import { PrismaPg } from "@prisma/adapter-pg";
import { CourseLevel, PrismaClient, Role, WeekDays } from "@prisma/client";
import bcrypt from 'bcrypt'
import {Pool} from 'pg'
const connectionString=process.env.DATABASE_URL
const pool=new Pool({connectionString})
const adapter=new PrismaPg(pool)
const prisma=new PrismaClient({adapter,log:['warn','error']})
async function main() {
    const adminHash=await bcrypt.hash('superadmin',10)
    const teacherHash=await bcrypt.hash('teacher',10)
    const studentHash=await bcrypt.hash('student',10)

    const admin=await prisma.user.create({
        data:{
            fullName:'Sardor',
            email:'superadmin@gmail.com',
            password:adminHash,
            position:'Superadmin',
            hire_date:new Date(),
            role:Role.SUPERADMIN
        }
    })
    const teacher = await prisma.teacher.create({
    data: {
      fullName: "Bakr teacher",
      email: "teacher@gmail.com",
      password: teacherHash,
      position: "Backend",
      experience: 3
    }
  })
  const student=await prisma.student.create({
    data:{
        fullName:'Jonibek',
        email:'student@gmail.com',
        password:studentHash,
        birth_date:new Date('2005-04-23')
    }
  })
   const course = await prisma.course.create({
    data: {
      name: "Full Stack",
      durationMonth: 8,
      durationLesson: 160,
      price: "2300000",
      level: CourseLevel.INTERMEDIATE
    }
  })
  const course2 = await prisma.course.create({
    data: {
      name: "Ceber Security",
      durationMonth: 8,
      durationLesson: 190,
      price: "2400000",
      level: CourseLevel.INTERMEDIATE
    }
  })
  const room=await prisma.room.create({
    data:{
        name:'Netflex',
        capacity:34
    }
  })
  const room2=await prisma.room.create({
    data:{
        name:'Whatsup',
        capacity:34
    }
  })
  const group=await prisma.group.create({
    data:{
        name:'N25',
        teacherId:teacher.id,
        userId:admin.id,
        roomId:room.id,
        courseId: course.id,
        startDate: new Date('2026-04-21'),
        startTime:'17:00',
        weekDays:[WeekDays.MONDAY,WeekDays.TUESDAY,WeekDays.WEDNESDAY,WeekDays.THURSDAY,WeekDays.FRIDAY]
    }
  })
  await prisma.studentGroup.create({
    data:{
        userId:admin.id,
        groupId:group.id,
        studentId: student.id
    }
  })

}
main()
    .then(()=>{
        console.log('seed added')
    })
    .catch((e)=>{
        console.error(e);
        process.exit(1)
        
    })
    .finally(async ()=>{
        await prisma.$disconnect()
    })