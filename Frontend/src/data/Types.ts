// ============================================================
// Vocational education domain types
// ============================================================

export type School = {
    id: string
    name: string
}

export type Course = {
    id: string
    name: string
    school_id: string
}

export type Class = {
    id: string
    name: string
    course_id: string
}

export type Teacher = {
    id: string
    name: string
    school_id: string
    // Legacy fields kept for algorithm compatibility
    freeTime?: [number, number][]
    subjects?: string[]
}

export type Classroom = {
    id: string
    name: string
    school_id: string
}

export type Discipline = {
    id: string
    name: string
    course_id: string
}

export type Module = {
    id: string
    name: string
    discipline_id: string
    total_hours: number
    block_duration: number
    teacher_id: string | null
    classroom_id: string | null
    // computed client-side
    sessionsRequired?: number
}

export type TimetableSlot = {
    id: string
    day: string
    start_time: string
    end_time: string
    school_id: string
}

export type ScheduledSession = {
    id: string
    module_id: string
    class_id: string
    teacher_id: string
    classroom_id: string
    slot_id: string
    created_at?: string
}

export type ModuleProgress = {
    module_id: string
    class_id: string
    completed_sessions: number
    remaining_sessions: number
}

// ============================================================
// Legacy algorithm types (kept for Java backend communication)
// ============================================================

export type Subject = {
    sem: number
    lectureCount: number
    isPractical: boolean
    roomCodes: string[]
    isFree: boolean
}

export type TeacherSchedulePeriod = [string, string, string, string] | null | [string, string, string]
export type TeacherScheduleDay = TeacherSchedulePeriod[]
type TeacherScheduleWeek = TeacherScheduleDay[]
export type TeacherSchedule = TeacherScheduleWeek | []

export type Period = [string, string, string] | [null, null, null]
export type Day = Period[] | null
type Week = Day[]
export type TimeTable = Week

export type YearTimeTable = Week[]
export type FullTimeTable = YearTimeTable[]

export type TimeTableStructure = {
    semesterCount: number
    sectionsPerSemester: number[]
    periodCount: number
    breaksPerSemester: number[][]
    dayCount: number
}

export type Student = {
    name: string
    rollNo: string
    semester: number
    section: number
    email: string
    phoneNumbers?: string
    address?: string
    attendance: number
}

export type Email = {
    subject: string
    heading: string
    message: string
    footer: string
}

export type ApiData = {
    serviceId: string
    templateId: string
    userId: string
}