import moment, { Moment } from "moment";
import { TEmployee } from "../employee/employee.interface";
import { TAttendance } from "./attendance.interface";
import { Attendance, AttendenceStatus } from "./attendance.model";
import { UserModel } from "../../basic_modules/user/user.model";
import { HolidayModel, HolidayType } from "../holiday/holiday.model";
import { LeaveModel } from "../leave-Balance/laveBalace.model";
import mongoose from "mongoose";
import { LeaveRequestModel } from "../leaveRequest/leaveRequest.model";
import { work_shifts } from "../employee/employee.constant";

const createAttendanceDB = async (payload: TAttendance) => {


}

async function createAttendance(
    { employee, currentTime, attendanceType, attendanceInfo}:
    { employee: TEmployee, currentTime: string, attendanceType: AttendenceStatus, attendanceInfo: { location: string, remark: string, is_accepted: boolean } }
) {
    return await Attendance.create({
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        user_id: employee.user_id,
        attendance: {
            type: attendanceType,
            first_check_in: currentTime,
            actual_attendance: attendanceType,
        },
        ...attendanceInfo 
    });
}
async function createSplitAttendance(
    { employee, currentTime, attendanceType, attendanceInfo  }:
    { employee: TEmployee, currentTime: string, attendanceType: AttendenceStatus, attendanceInfo: { location: string, remark: string, is_accepted: boolean } }
) {
    const attendance = new Attendance({
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        user_id: employee.user_id,
        attendance: {
            type: attendanceType,
            second_check_in: currentTime,
            actual_attendance: attendanceType,
        },
        ...attendanceInfo 
    });
}

async function checkTodayAttendance({employee,currentDate}:{employee:TEmployee,currentDate:string}) {
   const startOfDay = new Date(currentDate);
    startOfDay.setHours(0, 0, 0, 0);  // Start time at 00:00:00 for currentDate
    
    const endOfDay = new Date(currentDate);
    endOfDay.setHours(23, 59, 59, 999);  
    return  await Attendance.findOne({
        user_id: employee.user_id,
        company_id: employee.company_id,
        createdAt: {
            $gte: startOfDay, 
            $lte: endOfDay
        }
    }) as TAttendance | null;  
}  
 
function checkTimeBetweenOneHour ({checkInTime,graceTime,checkOutTime}
    :{checkInTime:string,graceTime:string,checkOutTime:string}
):{isWithinOneHour:boolean ,inBetweenTwoHoursOfCheckIn:boolean,currentTime:string,oneHourBeforeCheckIn:Moment,isBetweenWorkTimes:boolean}{
    const timeRightNow = moment();
     const currentTime = timeRightNow.format("HH:mm:ss")
// Provided time (static)
let providedTime = moment(checkInTime, "HH:mm:ss");

providedTime = providedTime.add(graceTime, "minutes");

let checkOutMoment = moment(checkOutTime,'HH:mm:ss')
const oneHourAfterCheckoutMoment = moment(checkOutMoment).add(1, "hours")
// One hour before provided time
const oneHourBeforeCheckIn = moment(providedTime).subtract(1, "hours");
const afterTwoHours = providedTime.add(2, "hours");
// Check if current time is between one hour before and the provided time
const isWithinOneHour = timeRightNow.isBetween(
  oneHourBeforeCheckIn,
  providedTime,
  undefined,
  "[]"
);

// In Work Hours after 2 hours
const isBetweenWorkTimes  = timeRightNow.isBetween(
    afterTwoHours,
    oneHourAfterCheckoutMoment,
     undefined,
  "[]"
)
const inBetweenTwoHoursOfCheckIn  = timeRightNow.isBetween(
    providedTime,
    afterTwoHours,
     undefined,
  "[]"
)

return {
    isWithinOneHour,
    currentTime,
    oneHourBeforeCheckIn,
    isBetweenWorkTimes,
    inBetweenTwoHoursOfCheckIn
}
}
async function checkAttendance({userId,location,remarks}:{userId:string,location:string,remarks:string}){
        const user = await UserModel.findById(userId).populate({
            path: "employee",
        });
   const currentDate = moment().format('YYYY-MM-DD HH:mm:ss');
    const currentDay = moment().format('dddd');
    const timeRightNow = moment();
    const currentTime = timeRightNow.format("HH:mm:ss")
// console.log(user)
    const employee = user.employee
    const employeeWorkshift = employee.work_shift
    const shiftName = employee.work_shift.shiftName
    const {company_id,branch_id, user_id  ,_id}= employee
    
    // console.log(employeeWorkshift)
    // Find today's attendance for the user
    const todaysRecord =await checkTodayAttendance({employee,currentDate})

    const holidays = await HolidayModel.findOne({
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        start_date: { $lte: currentDate },
        end_date: { $gte: currentDate}
    });
   
 const checkLeaves= await LeaveRequestModel.findOne({
    company_id,
    branch_id,
    user_id,
    employee_id:_id,
    start_date:{$lte: currentDate},
    end_date:{$gte:currentDate}
 
 })
 
 console.log(shiftName)
    if(!todaysRecord || shiftName==='split' ){
         //Check today is weekand or not 
    if(employee.weekand.includes(currentDay)){
         const holidayAttendance=  await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.WEEKEND,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false
    }}) 
        // console.log("Today is a holiday:", holidays.title || holidays);
        // console.log("Today is Leaves .")
        console.log("Today is Weekands")
        return  holidayAttendance
    }
if(checkLeaves){
    const holidayAttendance=  await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.LEAVE,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false
    }})
        // console.log("Today is a holiday:", holidays.title || holidays);
        console.log("Today is Leaves .")
        return  holidayAttendance
 }
    if (holidays) {
     const holidayAttendance=  await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.HOLIDAY,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:true
    }})
        // console.log("Today is a holiday:", holidays.title || holidays);
        return  holidayAttendance
    }
    // Check if today is a leave day for the employee
    const isTodayLeave = await LeaveModel.findOne({
        user_id: employee.user_id,
        start_date: { $lte: moment().endOf('day').toDate() },
        end_date: { $gte: moment().startOf('day').toDate() }
    });

    if (isTodayLeave) {
        console.log("Today is a leave day:");
        // Optionally, you can return or handle leave attendance here
        return;
    }
    console.log("Shift name",shiftName)
    if(shiftName === 'free'){
        await Attendance.create({
            company_id:employee.company_id,
            branch_id:employee.branch_id,
            user_id:employee.user_id ,
            attendance:[{
                type: AttendenceStatus.PRESENT,
                first_check_in: currentTime,
                actual_attendance : AttendenceStatus.PRESENT
            }]
        })

    }
    else if(shiftName === 'intensive'){
        console.log("shift is intensive",shiftName)
     const {oneHourBeforeCheckIn,currentTime,inBetweenTwoHoursOfCheckIn,isWithinOneHour,isBetweenWorkTimes}= checkTimeBetweenOneHour({checkInTime:employeeWorkshift.start_time,graceTime:employeeWorkshift.grace_time,checkOutTime:employeeWorkshift.end_time})

     if(isWithinOneHour){
      const attendance = await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.PRESENT,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false
    }}) 
     
    }
    if(inBetweenTwoHoursOfCheckIn){
          return await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.LATE,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false
    }})
    }
    if(isBetweenWorkTimes){
   const attendance = await createAttendance(
    {employee,currentTime,
    attendanceType:AttendenceStatus.ABSENT,
    attendanceInfo:{
    location,
    remark:'',
    is_accepted:true
   }}) 
   console.log("Todays attendance marked")
   return attendance
    }
    } 
    else{ 
        console.log(shiftName)
        const {start_time,end_time}= employeeWorkshift.first_time
        console.log(start_time,end_time)
        const {start_time:second_start_time,end_time:second_end_time}= employeeWorkshift.second_time
        const firstCheckInTime = checkTimeBetweenOneHour({checkInTime:start_time,graceTime:employeeWorkshift.grace_time,checkOutTime:end_time})

        const secondCheckInTime = checkTimeBetweenOneHour({checkInTime:second_start_time,graceTime:employeeWorkshift.grace_time,checkOutTime:second_end_time})
         const {
            oneHourBeforeCheckIn:firstOneHourBeforCheckIn,
            currentTime:firstCurrentTime,
            inBetweenTwoHoursOfCheckIn:isFirstBetweenTwoHoursOfCheckIN,
            isWithinOneHour:isFirstCheckIn,
            isBetweenWorkTimes:IsFirstBetweenWorkTimes
        }
         =firstCheckInTime
         const {
            oneHourBeforeCheckIn:secondOneHourBeforCheckIn, 
            currentTime:secondCurrentTime,
            inBetweenTwoHoursOfCheckIn:isSecondBetweenTwoHoursOfCheckIN,
            isWithinOneHour:isSecondCheckIn,  
            isBetweenWorkTimes:IsSecondBetweenWorkTimes
        }=secondCheckInTime
        console.log("First Check In Times",firstCheckInTime)
        console.log("Second Check In Times",secondCheckInTime)
        if(firstOneHourBeforCheckIn){ 
            const attendance = await Attendance.findOneAndUpdate({
            user_id: employee.user_id,
            company_id: employee.company_id,
        },{
            $set:{
                "attendance.first_check_in":firstCurrentTime,
                "attendance.actual_attendance":AttendenceStatus.PRESENT,
                "attendance.type":AttendenceStatus.PRESENT,
                location,
                remark:'',
                is_accepted:false
            }
        },{new:true})
        return attendance
        }
        if(isSecondCheckIn){
        const attendance = await Attendance.findOneAndUpdate({
            user_id: employee.user_id,
            company_id: employee.company_id,
        },{
            $set:{
                "attendance.second_check_in":secondCurrentTime,
                "attendance.actual_attendance":AttendenceStatus.PRESENT,
                "attendance.type":AttendenceStatus.PRESENT,
                location,
                remark:'',
                is_accepted:false
            }
        },{new:true})
        return attendance
        } 

         if(isFirstBetweenTwoHoursOfCheckIN){
          const attendance = await Attendance.findOneAndUpdate({
            user_id: employee.user_id,
            company_id: employee.company_id,
        },{
            $set:{
                "attendance.second_check_in":secondCurrentTime,
                "attendance.actual_attendance":AttendenceStatus.PRESENT,
                "attendance.type":AttendenceStatus.PRESENT,
                location,
                remark:'',
                is_accepted:false
            }
        },{new:true})
        return attendance
        }
        if(IsFirstBetweenWorkTimes){
          const attendance = await Attendance.findOneAndUpdate({
            user_id: employee.user_id,
            company_id: employee.company_id,
        },{
            $set:{
                "attendance.second_check_in":secondCurrentTime,
                "attendance.actual_attendance":AttendenceStatus.PRESENT,
                "attendance.type":AttendenceStatus.PRESENT,
                location,
                remark:'',
                is_accepted:true
            }
        },{new:true})
        return attendance
        }   
    
        if(isSecondBetweenTwoHoursOfCheckIN){
          const attendance = await Attendance.findOneAndUpdate({
            user_id: employee.user_id,
            company_id: employee.company_id,
        },{
            $set:{
                "attendance.second_check_in":secondCurrentTime,
                "attendance.actual_attendance":AttendenceStatus.LATE,
                "attendance.type":AttendenceStatus.LATE,
                location,
                remark:'',
                is_accepted:false
            }
        },{new:true})
        return attendance
        }
        if(IsSecondBetweenWorkTimes){
          const attendance = await Attendance.findOneAndUpdate({
            user_id: employee.user_id,
            company_id: employee.company_id,
        },{
            $set:{
                "attendance.second_check_in":secondCurrentTime,
                "attendance.actual_attendance":AttendenceStatus.LATE,
                "attendance.type":AttendenceStatus.LATE,
                location,
                remark:'',
                is_accepted:true
            }
        },{new:true})
        return attendance
           
    
    
  
    }
    //check employee exist or not
if(!user.employee){
    console.log("Employee Not Exist")
}
   
    }}
// console.log()
console.log("Todays Record Already Exist")
}
  




    checkAttendance({userId:"68b970d3bfab6d802edd5e4e",location:"Dhaka",remarks:''})
export const attendanceService = {
    createAttendanceDB,
    // createAttendance
}