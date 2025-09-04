import moment, { Moment } from "moment";
import { TEmployee } from "../employee/employee.interface";
import { TAttendance } from "./attendance.interface";
import { Attendance, AttendenceStatus } from "./attendance.model";
import { UserModel } from "../../basic_modules/user/user.model";
import { HolidayModel, HolidayType } from "../holiday/holiday.model";
import { LeaveModel } from "../leave-Balance/laveBalace.model";
import mongoose from "mongoose";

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
async function checkTodayAttendance({employee}:{employee:TEmployee}) {
  return  await Attendance.findOne({
        user_id: new mongoose.Types.ObjectId(employee.user_id),
        company_id: new mongoose.Types.ObjectId(employee.company_id),
        created_at: {
            $gte: moment().startOf('day').toDate(),
            $lte: moment().endOf('day').toDate()
        }
    }) as TAttendance | null; 
}

function checkTimeBetweenOneHour ({checkInTime,graceTime,checkOutTime}
    :{checkInTime:string,graceTime:string,checkOutTime:string}
):{isWithinOneHour:boolean,currentTime:string,oneHourBeforeCheckIn:Moment,isBetweenWorkTimes:boolean}{
    const timeRightNow = moment();
     const currentTime = timeRightNow.format("HH:mm:ss")
// Provided time (static)
let providedTime = moment(checkInTime, "HH:mm:ss");

providedTime = providedTime.add(graceTime, "minutes");

let checkOutMoment = moment(checkOutTime,'HH:mm:ss')
const oneHourAfterCheckoutMoment = moment(checkOutMoment).add(1, "hours")
// One hour before provided time
const oneHourBeforeCheckIn = moment(providedTime).subtract(1, "hours");

// Check if current time is between one hour before and the provided time
const isWithinOneHour = timeRightNow.isBetween(
  oneHourBeforeCheckIn,
  providedTime,
  undefined,
  "[]"
);

const isBetweenWorkTimes  = timeRightNow.isBetween(
    providedTime,
    oneHourAfterCheckoutMoment,
     undefined,
  "[]"
)

return {
    isWithinOneHour,
    currentTime,
    oneHourBeforeCheckIn,
    isBetweenWorkTimes
}
}
  async  function checkAttendance({userId,location,remarks}:{userId:string,location:string,remarks:string}){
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
    
    // Find today's attendance for the user
    const todaysRecord =await checkTodayAttendance({employee})
    // Check if today is a holiday
    // console.log(todaysRecord)  
 
    const holidays = await HolidayModel.findOne({
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        start_date: { $lte: currentDate },
        end_date: { $gte: currentDate}
    });
    console.log(holidays)

    if (holidays) {
        console.log("Today is a holiday:", holidays.title || holidays);
    }
    if(!todaysRecord ){
         //Check today is weekand or not 
    if(employee.weekand.includes(currentDay)){
        console.log("Today is Weekands")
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

    }   else if(shiftName === 'intensive'){
     const {oneHourBeforeCheckIn,currentTime,isWithinOneHour,isBetweenWorkTimes}= checkTimeBetweenOneHour({checkInTime:employeeWorkshift.start_time,graceTime:employeeWorkshift.grace_time,checkOutTime:employeeWorkshift.end_time})

     if(isWithinOneHour){
      const attendance = await attendanceService.createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.PRESENT,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:true
    }})
    
    }
    if(isBetweenWorkTimes){
   const attendance = await attendanceService.createAttendance(
    {employee,currentTime,
    attendanceType:AttendenceStatus.LATE,
    attendanceInfo:{
    location,
    remark:'',
    is_accepted:true
   }}) 
    console.log("Todays attendance marked")
    }
    else{
console.log(shiftName)
    }
    //check employee exist or not
if(!user.employee){
    console.log("Employee Not Exist")
}
   
    }}

console.log("Todays Record Already Exist")
}


    checkAttendance({userId:"68b970bcbfab6d802edd5e43",location:"Dhaka",remarks:''})
export const attendanceService = {
    createAttendanceDB,
    createAttendance
}