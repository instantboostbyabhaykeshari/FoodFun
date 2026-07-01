import Header from "./header";
import Sidebar from "./Sidebar";
import Bottom from "./bottom";
import "../Styles/layout.css";

const PageLayout = ({ children, className = "" }) => (
  <div className="ff-app">
    <Header />
    <div className="ff-body">
      <Sidebar />
      <main className={`ff-main ${className}`.trim()}>{children}</main>
    </div>
    <Bottom />
  </div>
);

export default PageLayout;
