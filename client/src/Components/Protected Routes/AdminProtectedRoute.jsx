import { Navigate,Outlet } from "react-router-dom";
import Adminlayout from "../Layout/Adminlayout";
const AdminProtectedRoute=()=>{
    const token=localStorage.getItem("token");
    const role=localStorage.getItem("role");

    //verify the authentication and admin role
    if(!token || !role || role.toLowerCase() !=="admin"){
        return <Navigate to="/login" replace/>;
    }
    //Render the matched admin component directly
    return(
        <Adminlayout >
            <Outlet/>;
        </Adminlayout>
    )
    
};
export default AdminProtectedRoute;