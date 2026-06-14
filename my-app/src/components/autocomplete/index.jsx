import React, { useCallback, useState, useEffect, useRef } from "react";
import "./autocomplete.css"
import Shimmer from "./shimmer";

const debounce = (fn, delay) => {
    let timer;

    return (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => {
            fn(...args)
        }, delay)
    }
}


const Autocomplete = () => {
    // https://dummyjson.com/products/search?q=phone
    const [query, setQuery] = useState("")
    const [inputValue, setInputValue] = useState("")
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const wrapperRef = useRef(null)
    const controllerRef = useRef(null)
    const [highlightedIndex, setHighlightedIndex] = useState(-1)



    const onChangeHandler = useCallback(debounce((value) => {
        setQuery(value)
    }, 300), [])

    useEffect(() => {
        if (query.trim().length < 2) {
            setData([]);

            return;
        }
        const fetchData = async () => {
            setLoading(true)

            const controller = new AbortController()
            controllerRef.current = controller

            try {
                const response = await fetch(`https://dummyjson.com/products/search?q=${query}`, { signal: controller.signal })
                const newRes = await response.json()
                setData(newRes?.products)

            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error(error);
                }
            } finally {
                setLoading(false);
            }
        }

        fetchData()
        return () => {
            controllerRef?.current?.abort();
        };
    }, [query])

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)

        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }

    }, [])

    const onKeyHandler = (e) => {
        if (!data.length) return
        console.log(e)
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault()
                setHighlightedIndex((prev) => Math.min(prev + 1, data.length - 1))

                break;
            case "ArrowUp":
                e.preventDefault();

                setHighlightedIndex((prev) =>
                    Math.max(prev - 1, 0)
                );

                break;

            case "Enter":
                e.preventDefault();

                if (highlightedIndex >= 0) {
                    const selectedItem = data[highlightedIndex];

                    setInputValue(selectedItem.title);
                    setQuery(selectedItem.title);
                    setIsOpen(false);
                }

                break;

            case "Escape":
                setIsOpen(false);
                break;
            default:
                break;
        }
    }

    useEffect(() => {
   setHighlightedIndex(-1);
}, [data]);



    return (
        <div className="parent" ref={wrapperRef}>
            <h2>Autocomplete</h2>

            <input id="autoComplete" name="autocomplete" type="text" onChange={(e) => {
                onChangeHandler(e.target.value)
                setInputValue(e.target.value)
            }}
                role="combobox"
                aria-expanded={isOpen}
                aria-autocomplete="list"
                onFocus={() => setIsOpen(true)}
                className="autocomplete"
                value={inputValue}
                onKeyDown={onKeyHandler}
            />
            {isOpen &&
                <div className="container">
                    {!loading &&
                        query &&
                        data.length === 0 &&
                        (
                            <p>No results found</p>
                        )}
                    {loading ? <Shimmer /> :
                        <ul role="listbox">
                            {data.map((item,index) => (
                                <li
                                    key={item?.id}
                                    onClick={() => {
                                        setInputValue(item.title);
                                        setQuery(item.title);
                                        setIsOpen(false);
                                    }}
                                    style={highlightedIndex === index ? {backgroundColor:"red"} : null}
                                >
                                    {item.title}
                                </li>
                            ))}
                        </ul>
                    }


                </div>
            }
        </div>
    )
}

export default Autocomplete