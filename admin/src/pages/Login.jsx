import React from 'react'
import { assets } from '../assets/assets'
import { useState } from 'react'
import { useContext } from 'react'
import { AdminContext } from '../context/AdminContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { DoctorContext } from '../context/DoctorContext'
const Login = () => {

  const [state, setState] = useState('Admin')
  const [email, SetEmail] = useState('')
  const [password, SetPassword] = useState('')
  const { setAToken, backendUrl } = useContext(AdminContext)
  const {setDToken}= useContext(DoctorContext)
  const onSubmitHandler = async (event) => {
    event.preventDefault()
    try {
      if (state === 'Admin') {
        const { data } = await axios.post(`${backendUrl}/api/admin/login`, { email, password })
        console.log("Login response:", data)
        if (data.success) {
          localStorage.setItem("aToken", data.token);
          setAToken(data.token); // triggers useEffect in AdminContext to fetch doctors
          toast.success("Logged in successfully!");
        } else {
          toast.error(data.message);
        }
      } else {
         
         const {data}= await axios.post(backendUrl+'/api/doctor/login',{email,password}) 
          if (data.success) {
          localStorage.setItem("dToken", data.token);
          setDToken(data.token); // triggers useEffect in AdminContext to fetch doctors
          toast.success("Logged in successfully!");
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {

    }
  }

  return (
    <form onSubmit={onSubmitHandler} className='min-h-[80vh] flex items-center'>
      <div className='flex flex-col gap-3 m-auto items-start p-8  min-w-[340px] sm:min-w-96 border rounded-xl text-[#5E5E5E] text-sm shadow-lg'>
        <p className='text-2xl font-semibold m-auto'><span className='text-primary'>{state}</span> Login</p>
        <div className='w-full'>
          <p>Email</p>
          <input onChange={(e) => SetEmail(e.target.value)} value={email} className='border border-[#DADADA] rounded w-full mt-1 p-2' type="email" required />
        </div>
        <div className='w-full'>
          <p>Password</p>
          <input onChange={(e) => SetPassword(e.target.value)} value={password} className='border border-[#DADADA] rounded w-full mt-1 p-2' type="password" required />
        </div>
        <button className='bg-primary w-full text-white py-2 rounded-md text-base '>Login</button>
        {
          state === 'Admin'
            ? <p>Doctor Login ?<span className='text-primary underline cursor-pointer' onClick={() => setState('Doctor')}>Click Here</span></p>
            : <p>Admin Login ?<span className='text-primary underline cursor-pointer' onClick={() => setState('Admin')}>Click Here</span></p>
        }
      </div>
    </form>
  )
}

export default Login