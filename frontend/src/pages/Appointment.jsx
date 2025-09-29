import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import RelatedDoctors from '../components/RelatedDoctors'
import { toast } from 'react-toastify'
import axios from 'axios'

const Appointment = () => {
  const { docId } = useParams()
  const { doctors, currencySymbol, backendUrl, token, getDoctorsData, userData } = useContext(AppContext)
  const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  const navigate = useNavigate()
  const [docInfo, setDocInfo] = useState(null)
  const [docSlots, setDocSlots] = useState([])
  const [slotIndex, setSlotIndex] = useState(0)
  const [slotTime, setSlotTime] = useState('')

  // Fetch doctor info from context
  useEffect(() => {
    if (!doctors || doctors.length === 0) return
    const found = doctors.find(doc => String(doc._id) === String(docId))
    setDocInfo(found || null)
  }, [doctors, docId])

  // Generate available slots
  useEffect(() => {
    if (!docInfo) return
    const generateSlots = () => {
      const slotsArr = []
      let today = new Date()

      for (let i = 0; i < 7; i++) {
        let currentDate = new Date(today)
        currentDate.setDate(today.getDate() + i)

        let endTime = new Date(today)
        endTime.setDate(today.getDate() + i)
        endTime.setHours(21, 0, 0, 0)

        if (today.getDate() === currentDate.getDate()) {
          currentDate.setHours(currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10)
          currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0)
        } else {
          currentDate.setHours(10)
          currentDate.setMinutes(0)
        }

        const timeSlots = []
        while (currentDate < endTime) {
          const formattedTime = currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          const day = currentDate.getDate()
          const month = currentDate.getMonth() + 1
          const year = currentDate.getFullYear()
          const slotDate = `${day}_${month}_${year}`

          // Handle undefined slots_booked
          const bookedSlots = docInfo.slots_booked?.[slotDate] || []
          const isSlotAvailable = !bookedSlots.includes(formattedTime)

          if (isSlotAvailable) {
            timeSlots.push({ dateTime: new Date(currentDate), time: formattedTime })
          }

          currentDate.setMinutes(currentDate.getMinutes() + 30)
        }

        slotsArr.push(timeSlots)
      }

      setDocSlots(slotsArr)

      // Preselect first available slot
      for (let i = 0; i < slotsArr.length; i++) {
        if (slotsArr[i].length > 0) {
          setSlotIndex(i)
          setSlotTime(slotsArr[i][0].time)
          break
        }
      }
    }

    generateSlots()
  }, [docInfo])

  // Book appointment
  const bookAppointment = async () => {
    if (!token) {
      toast.warn('Login to book appointment')
      return navigate('/login')
    }

    if (!docInfo || !userData || !slotTime) return toast.error('Select a valid slot')
    if (!docSlots[slotIndex] || docSlots[slotIndex].length === 0) return toast.error('Slot not available')

    try {
      const dateObj = docSlots[slotIndex][0].dateTime
      const day = dateObj.getDate()
      const month = dateObj.getMonth() + 1
      const year = dateObj.getFullYear()
      const slotDate = `${day}_${month}_${year}`

      const payload = {
        userId: userData._id,
        userData: userData,
        docId: docInfo._id,
        docData: docInfo,
        slotDate,
        slotTime,
        amount: docInfo.fees,
        date: Date.now(),
      }

      const { data } = await axios.post(
        `${backendUrl}/api/user/book-appointment`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (data.success) {
        toast.success(data.message)
        getDoctorsData()
        navigate('/my-appointments')
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  if (!docInfo) return <p>Loading doctor information...</p>

  return (
    <div className='w-full max-w-6xl m-5'>
      {/* Doctor details */}
      <div className='flex flex-col sm:flex-row gap-4'>
        <div>
          <img className='bg-blue-500 w-full sm:max-w-72 rounded-lg' src={docInfo?.image} alt={docInfo?.name || "Doctor"} />
        </div>

        <div className='flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0'>
          <p className='flex items-center gap-2 text-2xl font-medium text-gray-900'>{docInfo.name} <img className='w-5' src={assets.verified_icon} alt="" /></p>
          <div className='flex items-center gap-2 text-sm mt-1 text-gray-600'>
            <p>{docInfo.degree} - {docInfo.speciality}</p>
            <button className='py-0.5 px-2 border text-xs rounded-full'>{docInfo.experience}</button>
          </div>
          <div>
            <p className='flex items-center gap-1 text-sm font-medium text-gray-900 mt-3'>About <img src={assets.info_icon} alt="" /></p>
            <p className='text-sm text-gray-500 max-w-[700px] mt-1'>{docInfo.about}</p>
          </div>
          <p className='text-gray-500 font-medium mt-4'>Appointment fee: <span className='text-gray-600'>{currencySymbol}{docInfo.fees}</span></p>
        </div>
      </div>

      {/* Booking Slots */}
      <div className='sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700'>
        <p>Booking Slots</p>

        {/* Dates */}
        <div className='flex gap-3 items-center w-full overflow-x-scroll mt-4'>
          {docSlots.length > 0 ? docSlots.map((item, index) => (
            <div key={index}
                 onClick={() => setSlotIndex(index)}
                 className={`text-center py-6 min-w-16 rounded-full cursor-pointer ${slotIndex === index ? 'bg-blue-500 text-white' : 'border border-gray-200'}`}>
              <p>{item[0] && daysOfWeek[item[0].dateTime.getDay()]}</p>
              <p>{item[0] && item[0].dateTime.getDate()}</p>
            </div>
          )) : <p>No available dates</p>}
        </div>

        {/* Times */}
        <div className='flex items-center gap-3 w-full overflow-x-scroll mt-4'>
          {docSlots[slotIndex] ? docSlots[slotIndex].map((item, index) => (
            <p key={index}
               onClick={() => setSlotTime(item.time)}
               className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${item.time === slotTime ? 'bg-blue-500 text-white' : 'text-gray-600 border border-gray-300'}`}>
              {item.time.toLowerCase()}
            </p>
          )) : <p>No slots available</p>}
        </div>

        <button onClick={bookAppointment} className='bg-blue-500 text-white text-sm font-light px-14 py-3 rounded-full my-6'>Book an Appointment</button>
      </div>

      {/* Related doctors */}
      <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
    </div>
  )
}

export default Appointment
