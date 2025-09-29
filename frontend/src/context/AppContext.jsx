import { createContext, useEffect, useState } from "react";
import axios from 'axios';
import {toast} from 'react-toastify'

export const AppContext = createContext()
const AppContextProvider = (Props)=>{
       
   const currencySymbol = '$'
   const backendUrl= import.meta.env.VITE_BACKEND_URL
   const [doctors,setDoctors]= useState([])
   const [token,setToken] = useState(localStorage.getItem('token')?localStorage.getItem('token'):false)
   const [userData,setUserData]=useState(false)
   


    const getDoctorsData= async()=>{
        try {
            const {data} = await axios.get(backendUrl + '/api/doctor/list')
            if(data.success){
                     setDoctors(data.doctors)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    const loadUserProfileData=async()=>{
        try {
            const {data}=await axios.get(backendUrl + '/api/user/get-profile',{headers:{ Authorization: `Bearer ${token}`}})
            if(data.success){
               setUserData(data.user)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

     const Value={
        doctors,getDoctorsData,
        currencySymbol,
        token,setToken,
        backendUrl,
        userData,setUserData,
        loadUserProfileData,
    }

    useEffect(()=>{
        getDoctorsData()
    },[])

    useEffect(()=>{
        if(token){
            loadUserProfileData()
        }else{
            setUserData(false)
        }
    },[token])

    return(
        <AppContext.Provider value={Value}>
            {Props.children}
        </AppContext.Provider>
    )
}
export default AppContextProvider