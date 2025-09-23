import moment, { Moment } from "moment";
import { TEmployee } from "../employee/employee.interface";
import { TAttendance } from "./attendance.interface";
import { Attendance, AttendenceStatus } from "./attendance.model";
import { UserModel } from "../../basic_modules/user/user.model";
import { LeaveModel } from "../leave-Balance/laveBalace.model";
import mongoose from "mongoose";
import { LeaveRequestModel } from "../leaveRequest/leaveRequest.model";
import { work_shifts } from "../employee/employee.constant";
import { durationCalculationInMinutes } from "../employee/utils";
import { EventOrHolidayModel } from "../eventOrHoliday/eventOrHoliday.model";

const createAttendanceDB = async (payload: TAttendance) => {

}

async function createAttendance(
    { employee, currentTime, attendanceType, attendanceInfo,duration,events='check-in'}:
    { employee: TEmployee, currentTime: string,duration:number,events ?:'check-in' | 'check-out', attendanceType: AttendenceStatus, attendanceInfo: { location: string, remark: string, is_accepted: boolean ,} }
) {

    let attendance =  await checkTodayAttendance({employee,currentDate: new Date().toISOString()});

    // If not found, create new
    if (!attendance) {
      return await Attendance.create({
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        user_id: employee.user_id,
        attendance: {
            type: attendanceType,
            first_check_in: currentTime,
            actual_attendance: attendanceType,
            duration:duration
        },
        ...attendanceInfo 
    });
  }
const firstAttendance = attendance.attendance[0]
        if(events==='check-out' && firstAttendance.first_check_in){
attendance.attendance[0].first_check_out= currentTime 
 attendance.attendance[0].duration=durationCalculationInMinutes({start:currentTime,end:attendance.attendance[0].first_check_in})
        }
      await attendance.save();
      return attendance;
    }
 
    // return await Attendance.create({
    //     company_id: employee.company_id,
    //     branch_id: employee.branch_id,
    //     user_id: employee.user_id,
    //     attendance: {
    //         type: attendanceType,
    //         first_check_in: currentTime,
    //         actual_attendance: attendanceType,
    //         duration:duration
    //     },
    //     ...attendanceInfo 
    // });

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


export async function createOrUpdateFirstCheckIn({
  employee,
  firstCurrentTime,
  location,
  remarks,
  attendanceType,
  events
}: {
  employee: TEmployee;
  firstCurrentTime: string;
  location: string;
  remarks: string;
  attendanceType: AttendenceStatus;
  events:'check-in' | 'check-out'
}) {
  try {
    // Check for existing attendance record
    let attendance =  await checkTodayAttendance({employee,currentDate: new Date().toISOString()});

    // If not found, create new
    if (!attendance) {
      attendance = new Attendance({
        user_id: employee.user_id,
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        attendance: [
          {
            type: attendanceType,
            first_check_in: firstCurrentTime,
            first_check_out: null,
            duration: 0,
            actual_attendance: attendanceType,
          },
        //   {
        //     type: null,
        //     first_check_in: null, 
        //     first_check_out: null,
        //     duration: 0,
        //     actual_attendance: null, 
        //   }
        ],
        location,
        remark: remarks,
        is_accepted: true,
        created_at: new Date(),
        updated_at: new Date(),
      });
console.log(events,attendance.attendance[0])
        if(events==='check-out' && attendance.attendance[0].first_check_in){
            console.log("Here")
attendance.attendance[0].first_check_out= firstCurrentTime 
// attendance
 attendance.attendance[0].duration=durationCalculationInMinutes({start:firstCurrentTime,end:attendance.attendance[0].first_check_in})
        }
// console.log(attendance)
      await attendance.save();
      return attendance;
    }
 
    const existingFirstAttendance = attendance.attendance[0];
    if(events==='check-in' && !existingFirstAttendance.first_check_in){
      existingFirstAttendance.first_check_in = firstCurrentTime;
      existingFirstAttendance.actual_attendance = attendanceType;  
      existingFirstAttendance.type = attendanceType; 
     } else{
        console.log("first check out",events)
if(events==='check-out' && !existingFirstAttendance.first_check_in && !existingFirstAttendance.first_check_out && !existingFirstAttendance.type){
    // console.log(firstCurrentTime,events)
existingFirstAttendance.first_check_in= firstCurrentTime
existingFirstAttendance.actual_attendance = attendanceType;
existingFirstAttendance.type = attendanceType;
}else if(events==='check-out' && existingFirstAttendance.first_check_in && !existingFirstAttendance.first_check_out){
    existingFirstAttendance.first_check_out= firstCurrentTime
// existingFirstAttendance.actual_attendance = attendanceType;
// existingFirstAttendance.type = attendanceType; 
}
// Duplicate Check-out Prevention
// existingFirstAttendance.first_check_out= firstCurrentTime
 existingFirstAttendance.duration= durationCalculationInMinutes({start:firstCurrentTime,end:existingFirstAttendance.first_check_in})  
//  console.log(existingFirstAttendance.duration)
        }
      attendance.location = location; 
      attendance.remark = remarks;
      attendance.is_accepted = true;
      attendance.updated_at = new Date();
// console.log(events,attendance) 
      await attendance.save(); 

    return attendance;
  } catch (error) {
    console.error("Error in createOrUpdateFirstCheckIn:", error);
    throw error;
  }
}
export async function createOrUpdateSecondCheckOut({
  employee,
  secondCurrentTime,
  location,
  remarks,
  duration,
  attendanceType,
  events
}: {
  employee: TEmployee;
  secondCurrentTime: string;
  location: string;
  remarks: string;
  duration: number;
  attendanceType:AttendenceStatus,
  events:'check-in' | 'check-out'
}) {
  try {
    console.log("Second Check Out Time:", secondCurrentTime);
    // Step 1: Find the existing attendance record
    let attendance = await checkTodayAttendance({employee,currentDate: new Date().toISOString()});

    // Step 2: If no attendance document exists, create it with second check-out filled
    if (!attendance) {
      attendance = new Attendance({
        user_id: employee.user_id,
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        attendance: [
          {
            type:  AttendenceStatus.ABSENT,
            first_check_in: null,
            first_check_out: null,
            duration: 0,
            actual_attendance: AttendenceStatus.ABSENT,
          }, 
          {
            type:attendanceType,
            first_check_in: secondCurrentTime,
            first_check_out: null,
            duration: duration,
            actual_attendance:attendanceType,
          }
        ],
        location,
        remark: remarks,
        is_accepted: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      await attendance.save();
      return attendance;
    }     
    const secondAttendance = attendance.attendance[1];
    // console.log(secondAttendance)
    // Step 3: If attendance exists but second entry is missing, add it 
   
    if (!secondAttendance) {
      attendance.attendance[1] = { 
        type: attendanceType,
        first_check_in: secondCurrentTime, 
        first_check_out: null,
        duration: duration,
        actual_attendance: attendanceType,  
      };
    } else { 
      // Step 4: If second entry exists, update it
    //   secondAttendance.first_check_out = secondCurrentTime;
    if(events==='check-out' && secondAttendance.first_check_in){
        console.log('Which One')
        secondAttendance.first_check_out= secondCurrentTime
        secondAttendance.duration= durationCalculationInMinutes({start:secondCurrentTime,end:secondAttendance.first_check_in})
    }
      secondAttendance.duration = durationCalculationInMinutes({start:secondCurrentTime,end:secondAttendance.first_check_in});
    }

    // Step 5: Update other fields
    attendance.location = location; 
    attendance.remark = remarks; 
    attendance.is_accepted = true;
    attendance.updated_at = new Date();

    await attendance.save();
    return attendance; 
  } catch (error) {
    console.error("Error in createOrUpdateSecondCheckOut:", error);
    throw error;
  }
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
    })   
}  
 
function checkTimeBetweenOneHour ({checkInTime,graceTime,checkOutTime}
    :{checkInTime:string,graceTime:string,checkOutTime:string}
):{isWithinOneHour:boolean ,inBetweenTwoHoursOfCheckIn:boolean,currentTime:string,oneHourBeforeCheckIn:string,isBetweenWorkTimes:boolean}{
    const timeRightNow = moment();
     const currentTime = timeRightNow.format("HH:mm:ss")
// Provided time (static)
let providedTime = moment(checkInTime, "HH:mm:ss");
console.log("Provided",providedTime.format("HH:mm:ss"))
// console.log("Provided Time  : =",providedTime.format("HH:mm:ss"))
providedTime = providedTime.add(graceTime, "minutes");
let checkOutMoment = moment(checkOutTime,'HH:mm:ss')
const oneHourAfterCheckoutMoment = moment(checkOutMoment).add(1, "hours")
// One hour before provided time
const oneHourBeforeCheckIn = moment(providedTime).subtract(1, "hours");
const afterTwoHours = moment(providedTime).add(2, "hours");
const isWithinOneHour = timeRightNow.isBetween(
  oneHourBeforeCheckIn,
  providedTime, 
  undefined,
  "[]"
);
console.log("Is With In One Hour :",isWithinOneHour,providedTime.format("HH:mm:ss"),oneHourBeforeCheckIn.format("HH:mm:ss") )
// console.log(afterTwoHours)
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
    oneHourBeforeCheckIn : oneHourBeforeCheckIn.format("HH:mm:ss"),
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
    
    // Find today's attendance for the user
    const todaysRecord =await checkTodayAttendance({employee,currentDate})
    
    const holidays = await EventOrHolidayModel.findOne({
        company_id: employee.company_id,
        start_date: { $lte: currentDate },
        end_date: { $gte: currentDate}
    });
    // console.log(holidays)
    
    const checkLeaves= await LeaveRequestModel.findOne({
        company_id,
        branch_id,
        user_id,
        employee_id:_id,
        start_date:{$lte: currentDate},
        end_date:{$gte:currentDate}
        
    })
    const firstAttendance = todaysRecord?.attendance[0]

    const isPreviousAttendanceComplete = (firstAttendance?.first_check_in && firstAttendance.type && firstAttendance ) ? true : false
    if(!todaysRecord || isPreviousAttendanceComplete ){

    if(employee.weekEnd.includes(currentDay)){
        return await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.WEEKEND,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false
    },
    duration:0
  }) 
    }
     if (holidays) {
     return await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.HOLIDAY,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:true
    },
    duration:0
  })   
    }
   if(checkLeaves){
       return   await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.LEAVE,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false
    },
    duration:0
  })
    }
    // Check if today is a leave day for the employee
    const isTodayLeave = await LeaveModel.findOne({
        user_id: employee.user_id,
        start_date: { $lte: moment().endOf('day').toDate() },
        end_date: { $gte: moment().startOf('day').toDate() }
    }); 

    if (isTodayLeave) {
     return  await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.LEAVE,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false,
      },
      duration:0
  })
       
    }
    // console.log("Shift name",shiftName)
    if(shiftName === 'free'){
        const attendaceType =firstAttendance?.type as AttendenceStatus | null | undefined
        if(!attendaceType){   
return await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.PRESENT,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false 
    },
    duration:durationCalculationInMinutes({start:currentTime,end:firstAttendance?.first_check_in}),
  }) 
}

  if(attendaceType === AttendenceStatus.PRESENT){
    return await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.PRESENT,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false 
    },
    duration:durationCalculationInMinutes({start:currentTime,end:firstAttendance?.first_check_in}),
    events:'check-out'
  }) 
}
          }
        
    else if(shiftName === 'intensive'){
     const {oneHourBeforeCheckIn,currentTime,inBetweenTwoHoursOfCheckIn,isWithinOneHour,isBetweenWorkTimes}= checkTimeBetweenOneHour({checkInTime:employeeWorkshift.start_time,graceTime:employeeWorkshift.grace_time,checkOutTime:employeeWorkshift.end_time})

     if(isWithinOneHour){
      return await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.PRESENT,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false 
    },
    duration:durationCalculationInMinutes({start:currentTime,end:firstAttendance?.first_check_in}),
    
  }) 
     
    }
    if(inBetweenTwoHoursOfCheckIn){
          return await createAttendance(
        {employee,currentTime,
        attendanceType:AttendenceStatus.LATE,
        attendanceInfo:{
        location,
        remark:'',
        is_accepted:false
    },
      duration:durationCalculationInMinutes({start:currentTime,end:firstAttendance?.first_check_in})
  })
    }
    if(isBetweenWorkTimes){ 
      console.log("Between Work Times")
   const attendance = await createAttendance( 
    {employee,currentTime,
    attendanceType:AttendenceStatus.LATE, 
    attendanceInfo:{
    location,
    remark:'', 
    is_accepted:true 
   },
    duration:durationCalculationInMinutes({start:currentTime,end:firstAttendance?.first_check_in}),
    events:'check-out'
  }) 
   return attendance
    }
    } 
    else{ 
      const {start_time,end_time}= employeeWorkshift.first_time
        // console.log(start_time,end_time)
        const {start_time:second_start_time,end_time:second_end_time}= employeeWorkshift.second_time
        const firstCheckInTime = checkTimeBetweenOneHour({checkInTime:start_time,graceTime:employeeWorkshift.grace_time,checkOutTime:end_time})

        const secondCheckInTime = checkTimeBetweenOneHour({checkInTime:second_start_time,graceTime:employeeWorkshift.grace_time,checkOutTime:second_end_time})
         const {
            oneHourBeforeCheckIn:oneHourBeforeFirstCheckIn,
            currentTime:firstCurrentTime,
            inBetweenTwoHoursOfCheckIn:isBetweenTwoHoursOfFirstCheckIN,
            isWithinOneHour:isWithInOneHourOfFirstCheckIn,
            isBetweenWorkTimes:isBetweenFirstWorkTimes
        }
         =firstCheckInTime
         const {
            oneHourBeforeCheckIn:oneHourBeforeSecondCheckIn, 
            currentTime:secondCurrentTime,
            inBetweenTwoHoursOfCheckIn:isBetweenTwoHoursOfSecondCheckIN, 
            isWithinOneHour:isWithInOneHourOfSecondCheckIn,  
            isBetweenWorkTimes:isBetweenSecondWorkTimes
        }=secondCheckInTime
        console.log("First Check In Times",firstCheckInTime)
        console.log("Second Check In Times",secondCheckInTime) 
        if(isWithInOneHourOfFirstCheckIn){ 
            console.warn("Before One Hour of First Check In")
          return await createOrUpdateFirstCheckIn({
            employee,
            firstCurrentTime, 
            location,
            remarks,  
            attendanceType:AttendenceStatus.PRESENT, 
            events:'check-in'
          })
        }   
        if(isBetweenTwoHoursOfFirstCheckIN){  
             console.warn("Between Two Hours of First Check In Time")
          return await createOrUpdateFirstCheckIn({ 
            employee,
            firstCurrentTime,
            location,
            remarks,
            attendanceType:AttendenceStatus.LATE,
            events:'check-in'
          })
        }    

        if(isBetweenFirstWorkTimes){
            console.debug("Between Two Hours after of First Check In Time ")
            return await createOrUpdateFirstCheckIn({
            employee,
            firstCurrentTime, 
            location, 
            remarks, 
            attendanceType:AttendenceStatus.LATE,
            events:'check-out'
          })
        }
        if(isWithInOneHourOfSecondCheckIn){ 
            console.log("Second Check In Time Within One Hour") 
        const second = await createOrUpdateSecondCheckOut({
            employee, 
            secondCurrentTime:secondCurrentTime,
            location,
            remarks,  
            duration:0,
            attendanceType:AttendenceStatus.PRESENT,
            events:'check-in'
          })
          console.log(second)
        return
        }  
        if(isBetweenTwoHoursOfSecondCheckIN){
        const second = await createOrUpdateSecondCheckOut({
            employee,
            secondCurrentTime:secondCurrentTime, 
            location,
            remarks,
            duration:0,
            attendanceType:AttendenceStatus.LATE,
             events:'check-in'
          })
          console.log('487',second)
        return
        } 
        if(isBetweenSecondWorkTimes){
        const second = await createOrUpdateSecondCheckOut({
            employee,
            secondCurrentTime:secondCurrentTime, 
            location,
            remarks,
            duration:0,
            attendanceType:AttendenceStatus.LATE,
            events:'check-out'
          })
          console.log('487',second)
        return
        } 
        

   
    //check employee exist or not
if(!user.employee){
    console.log("Employee Not Exist")
}
   
    }}
// console.log()
// console.log("Todays Record Already Exist")68ce4cfbe1b9c3e1d456d1d3
}

    // checkAttendance({userId:"68b970bcbfab6d802edd5e43",location:"Dhaka",remarks:''})
export const attendanceService = {
    createAttendanceDB,
    checkAttendance
    // createAttendance
} 