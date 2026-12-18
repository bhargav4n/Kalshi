import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router"
import type { EventItem, Market } from "../types/types";
import { OrderFrom } from "../componenets/OrderForm";
import { useNavigate } from "react-router";

// interface event 

export const Markets = () => 
{
    const navigate = useNavigate();
    const {eventId} = useParams();
    const [event, setevent] = useState<EventItem|null>(null);
    const [markets, setmarket] = useState<Market[]>([]);
    const [marketId, setmarketId] = useState<string>();
    const [marketTitle, setmarketTitle] = useState<string>();

    useEffect(()=>{
        axios.get(`http://localhost:3001/api/user/events/${eventId}`, {withCredentials : true})
            .then((res)=>{
                setevent(res.data);
                setmarket(res.data.markets);
                setmarketId(res.data.markets[0].id);
                setmarketTitle(res.data.markets[0].title);
            })
    },[])

    if (!event) return <p>Event not found</p>;

    return <div>
        <div style={{display:"flex", justifyContent:"space-between"}}>
            <div>
                <h1>{event.title}</h1>
            </div>
            <div>
                <button style={{marginTop:30, marginRight:20}} onClick={()=>navigate("/events")}>Back</button>
            </div>
        </div>
        <p>Category : {event.category}</p>
        <div style={{ display: "flex", alignItems: "flex-start" }}>
            <div style={{
                border: '1px solid #ccc',
                backgroundColor : "#E5E4E2",
                borderRadius: '5px',
                padding: '20px',
                margin: '10px',
                cursor:"pointer",
                flex:1,
                height: "auto",
                boxShadow: '2px 2px 5px rgba(0, 0, 0, 0.1)'}}>
                    <div>
                        {
                            markets.map((item)=>(
                                <div key={item.id} onClick={()=>{
                                        setmarketId(item.id);
                                        setmarketTitle(item.title)
                                    }}>
                                        <div style={{padding: '20px',margin: '10px',}}>
                                            <div>
                                                {item.title}
                                            </div>                                 
                                        </div>
                                </div>
                            ))
                        }
                    </div>
            </div>
            <div>
                <OrderFrom marketId ={`${marketId}`} markettitle={`${marketTitle}`}/>
            </div>
        </div>
        </div>   
}