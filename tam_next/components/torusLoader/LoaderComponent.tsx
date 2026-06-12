import { LuRefreshCw } from "react-icons/lu";

interface LoaderProps {
  accentColor: string;
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({ accentColor, className }) => {
  return (
    <div className={`flex items-center justify-center`}>
      <LuRefreshCw
        key="refresh-icon"
        title="Loading..."
        className={` ${className ? className : "text-4xl"} animate-spin`}
        style={{ color: accentColor }}
      />
    </div>
  );
};

export default Loader;