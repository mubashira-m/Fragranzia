import Header from "../Header";
import Footer from "../Footer";
import { Outlet, useLocation } from "react-router-dom";

const UserLayout = () => {
  const location = useLocation();

  const footerPages = [
    "/",
    "/allproducts",
    "/about",
    "/cart"
  ];

  const showFooter =
    footerPages.includes(location.pathname) ||
    /^\/product\/[^/]+$/.test(location.pathname);

  return (
    <div className="user-layout">
      <Header />

      <main className="user-main">
        <Outlet />
      </main>

      {showFooter && <Footer />}
    </div>
  );
};

export default UserLayout;