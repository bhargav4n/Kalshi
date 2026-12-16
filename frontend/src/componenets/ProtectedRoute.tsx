import axios from "axios";
import { useEffect, useState } from "react";
import {Outlet, Navigate } from "react-router";

const ProtectedRoute = () => {
    const [status, setStatus] = useState("loading");

    useEffect(()=>{
        axios.get("http://localhost:3001/api/user/profile", {withCredentials : true})
            .then((res=>setStatus(res.status==200 ? "yes" : "no")))
            .catch(()=>setStatus("no"))
    },[])

    if (status === "loading") return <div>Loading...</div>;
    if(status=="no") return <Navigate to="/signin"/>
    return <Outlet />
}

export default ProtectedRoute;