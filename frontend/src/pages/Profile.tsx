import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";


export const Profile = () => {
    const navigate = useNavigate();
    const [username, setusername] = useState("");
    const [email, setemail ] = useState("");
    const [balance,setbalance] = useState(0);
    const [lockedbal, setlockedbal] = useState(0);

    const logoutFn = async() => { 
        try
        {
            await axios.post("http://localhost:3001/api/auth/logout", {}, {withCredentials : true});
            navigate("/signin");
        }
        catch(error : any)
        {
            console.log(error.message);
        }
    }

    useEffect(()=>{
        axios.get("http://localhost:3001/api/user/profile", {withCredentials : true})
            .then((res)=>{
                setusername(res.data.Name);
                setemail(res.data.Email);
                setbalance(res.data.Balance);
                setlockedbal(res.data.LockedBalance);
            })
            .catch((error)=>console.log(error))
    },[])

    return <div>
        <h1>Profile</h1>
        <div style={{marginBottom:20}}>
            Name : {username}
        </div>
        <div style={{marginBottom:20}}>
            Email : {email}
        </div>
        <div style={{marginBottom:20}}>
            Balance : {balance}
        </div>
        <div style={{marginBottom:20}}>
            Locked Balance : {lockedbal}
        </div>
        <button onClick={logoutFn}>Log out</button>
    </div>
}