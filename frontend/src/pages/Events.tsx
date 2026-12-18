import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router"
import type { EventItem } from "../types/types";

const formatDateTime = (isoString: string): string => {
  const dataD = new Date(isoString).toLocaleString('en-IN', {
    dateStyle: 'medium', 
    timeStyle: 'short',  
  });
  return dataD;
};

export const Events = () =>{
    const naviagte = useNavigate();
    const [event, setevent] = useState<EventItem[]>([]);
    
    const signupFn = () => { 
        naviagte("/signup");
    }    

    const signinFn = () => { 
        naviagte("/signin");
    }

    useEffect(()=>{
        axios.get("http://localhost:3001/api/user/events", {withCredentials : true})
        .then((res)=>{
            setevent(res.data.eventDetails);
        });},[])

    
    const allFn= () =>{
        axios.get("http://localhost:3001/api/user/events", {withCredentials : true})
        .then((res)=>{
            setevent((res.data.eventDetails));
        })
    }

    const sportsFn= () =>{
        axios.get("http://localhost:3001/api/user/events", {withCredentials : true})
        .then((res)=>{
            setevent((res.data.eventDetails).filter((item:any)=>item.category==="Sports"));
        })
    }

    const economyFn= () =>{
        axios.get("http://localhost:3001/api/user/events", {withCredentials : true})
        .then((res)=>{
            setevent((res.data.eventDetails).filter((item:any)=>item.category==="Economy"));
        })
    }


    return <div style={{display:"flex", justifyContent: "space-between"}}>
    <div style={{flex : 1,}}>
        <div style={{display:"flex", justifyContent:"space-between"}}>
            <div>
                <h1>Events</h1>
            </div>
            <div style={{display:"flex"}}>
                <div style={{marginTop:30, marginRight:20}}>
                    <button onClick={allFn}>All</button>
                </div>
                <div style={{marginTop:30, marginRight:20}}>
                    <button onClick={sportsFn}>Sports</button>
                </div>
                <div style={{marginTop:30, marginRight:20}}>
                    <button onClick={economyFn}>Economy</button>
                </div>
            </div>
        </div>
        <div>
        {
            event.map((item) => (
                <div onClick={()=>naviagte(`/events/${item.id}`)} key={item.id} style={{
                        border: '1px solid #ccc',
                        backgroundColor : "#E5E4E2",
                        borderRadius: '5px',
                        padding: '20px',
                        margin: '10px',
                        cursor:"pointer",
                        boxShadow: '2px 2px 5px rgba(0, 0, 0, 0.1)',}}>
                    <p>Title : {item.title}</p>
                    <p>Category : {item.category}</p>
                    <p>Ends: {formatDateTime(item.endTime)}</p>
                </div>
            ))
        }
        </div>
    </div>
    <div style={{display:"flex",marginTop:30}}>
        <div style={{ marginRight:10}}>
            <button onClick={signupFn}>Sign up</button>
        </div>
        <div >
            <button onClick={signinFn}>Log in</button>
        </div>
    </div>
    </div>
}