import React, { useEffect, useState } from 'react';
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetClose,
} from "@/components/ui/sheet";
import { Calendar } from "@/components/ui/calendar";
import { Button } from '@/components/ui/button';
import GlobalApi from '@/app/_services/GlobalApi';
import { useUser } from "@clerk/nextjs";
import { toast } from 'sonner';
import { format } from 'date-fns';
import { TIME_SLOTS, BOOKING_DATE_FORMAT_DATE_FNS } from '@/app/_lib/slots';

function BookingSection({ children, business }) {
    const [date, setDate] = useState(new Date());
    const [timeSlot, setTimeSlot] = useState([]);
    const [selectedTime, setSelectedTime] = useState();
    const [bookedSlot, setBookedSlot] = useState([]);
    const { user } = useUser();

    useEffect(() => {
        getTime();
    }, []);

    useEffect(() => {
        date && loadBookedSlots();
    }, [date])

    const loadBookedSlots = () => {
        GlobalApi.getBookedSlots(business.id, format(date, BOOKING_DATE_FORMAT_DATE_FNS)).then(
            resp => {
                setBookedSlot(resp.bookings);
            }
        )
    }

    const getTime = () => {
        setTimeSlot(TIME_SLOTS.map((time) => ({ time })));
    };

    const saveBooking = () => {
        // The user's identity is taken from the session on the server.
        GlobalApi.createNewBooking(
            business.id,
            format(date, BOOKING_DATE_FORMAT_DATE_FNS),
            selectedTime
        ).then(
            resp => {
                if (resp?.ok) {
                    setDate();
                    setSelectedTime('');
                    toast('Service Booked successfully')
                } else {
                    toast(resp?.error || 'Error while creating booking')
                }
            }, (e) => {
                toast('Error while creating booking')
            }
        )
    }

    const isSlotBooked = (time) => {
        return bookedSlot.find(item => item.time == time)
    }

    return (
        <div>
            <Sheet>
                <SheetTrigger asChild>{children}</SheetTrigger>
                <SheetContent className='overflow-auto'>
                    <SheetHeader>
                        <SheetTitle>Book a Service</SheetTitle>
                        <p>Select Time and Date slot to book an appointment.</p>

                        <div className='flex flex-col gap-5 items-baseline '>
                            <h2 className='mt-5 font-bold'>Select Date</h2>
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                className="rounded-md border"
                            />
                        </div>
                        <div className='flex flex-col gap-5 items-baseline'>
                            <h2 className='my-5 font-bold'>Select Time Slot</h2>

                            <div className='grid grid-cols-3 gap-3'>
                                {timeSlot.map((item, index) => (
                                    <Button key={index}
                                        disabled={isSlotBooked(item.time)}
                                        variant='outline'
                                        className={`border rounded-full p-2 px-3 hover:bg-primary hover:text-white ${selectedTime == item.time && 'bg-primary text-white'}`}
                                        onClick={() => setSelectedTime(item.time)}>
                                        {item.time}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </SheetHeader>
                    <SheetFooter className="mt-5">
                        <SheetClose asChild>
                            <div className='flex gap-5'>
                                <Button variant="destructive" className="">cancel</Button>
                                <Button disabled={!(selectedTime && date)}
                                    onClick={() => saveBooking()}>Book</Button>
                            </div>
                        </SheetClose>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
    );
}

export default BookingSection;