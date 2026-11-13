import PropTypes from "prop-types";
import { useContext } from "react";
import { ShopContext } from "../contextStore/ShopContext";

function TextContent({ text1, text2 }) {
  const { showPara } = useContext(ShopContext);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 uppercase">
          {text1} <span className="text-gray-500 font-medium">{text2}</span>
        </h2>
        <div className="w-10 sm:w-16 h-[2px] bg-gray-800"></div>
      </div>
      {!showPara && (
        <p className="text-sm sm:text-base text-gray-500 max-w-xl">
          Discover our curated collection crafted with quality, comfort, and everyday style.
        </p>
      )}
    </div>
  );
}

TextContent.propTypes = {
  text1: PropTypes.string.isRequired,
  text2: PropTypes.string.isRequired,
};

export default TextContent;
