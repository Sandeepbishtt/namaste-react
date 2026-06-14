import "./autocomplete.css"

const Shimmer = () => {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="shimmer-item"
        />
      ))}
    </>
  );
};

export default Shimmer