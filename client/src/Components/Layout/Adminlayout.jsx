import Sidebar from '../Sidebar';
const Adminlayout = ({children})=>{
    return(
        <div className="admin-layout" >
            <Sidebar/>
            <div className="">
                {children}
            </div>
        </div>
    )
}
export default Adminlayout;