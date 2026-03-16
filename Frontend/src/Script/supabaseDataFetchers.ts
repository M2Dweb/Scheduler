import { supabase } from '../lib/supabase'
import type {
    Course, Class, Teacher, Classroom, Discipline,
    Module, TimetableSlot, ScheduledSession, ModuleProgress
} from '../data/Types'

// ============================================================
// COURSES
// ============================================================

export const getCourses = async (schoolId: string): Promise<Course[]> => {
    const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('school_id', schoolId)
        .order('name')
    if (error) { console.error('getCourses:', error); return [] }
    return data ?? []
}

export const saveCourse = async (course: Omit<Course, 'id'>): Promise<Course | null> => {
    const { data, error } = await supabase.from('courses').insert(course).select().single()
    if (error) { console.error('saveCourse:', error); return null }
    return data
}

export const updateCourse = async (id: string, updates: Partial<Course>): Promise<Course | null> => {
    const { data, error } = await supabase.from('courses').update(updates).eq('id', id).select().single()
    if (error) { console.error('updateCourse:', error); return null }
    return data
}

export const deleteCourse = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('courses').delete().eq('id', id)
    if (error) { console.error('deleteCourse:', error); return false }
    return true
}

// ============================================================
// CLASSES
// ============================================================

export const getClasses = async (courseId?: string): Promise<Class[]> => {
    let query = supabase.from('classes').select('*').order('name')
    if (courseId) query = query.eq('course_id', courseId)
    const { data, error } = await query
    if (error) { console.error('getClasses:', error); return [] }
    return data ?? []
}

export const saveClass = async (cls: Omit<Class, 'id'>): Promise<Class | null> => {
    const { data, error } = await supabase.from('classes').insert(cls).select().single()
    if (error) { console.error('saveClass:', error); return null }
    return data
}

export const updateClass = async (id: string, updates: Partial<Class>): Promise<Class | null> => {
    const { data, error } = await supabase.from('classes').update(updates).eq('id', id).select().single()
    if (error) { console.error('updateClass:', error); return null }
    return data
}

export const deleteClass = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('classes').delete().eq('id', id)
    if (error) { console.error('deleteClass:', error); return false }
    return true
}

// ============================================================
// TEACHERS
// ============================================================

export const getTeachers = async (schoolId: string): Promise<Teacher[]> => {
    const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .eq('school_id', schoolId)
        .order('name')
    if (error) { console.error('getTeachers:', error); return [] }
    return data ?? []
}

export const saveTeacher = async (teacher: Omit<Teacher, 'id'>): Promise<Teacher | null> => {
    const { data, error } = await supabase.from('teachers').insert(teacher).select().single()
    if (error) { console.error('saveTeacher:', error); return null }
    return data
}

export const updateTeacher = async (id: string, updates: Partial<Teacher>): Promise<Teacher | null> => {
    const { data, error } = await supabase.from('teachers').update(updates).eq('id', id).select().single()
    if (error) { console.error('updateTeacher:', error); return null }
    return data
}

export const deleteTeacher = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('teachers').delete().eq('id', id)
    if (error) { console.error('deleteTeacher:', error); return false }
    return true
}

// ============================================================
// CLASSROOMS
// ============================================================

export const getClassrooms = async (schoolId: string): Promise<Classroom[]> => {
    const { data, error } = await supabase
        .from('classrooms')
        .select('*')
        .eq('school_id', schoolId)
        .order('name')
    if (error) { console.error('getClassrooms:', error); return [] }
    return data ?? []
}

export const saveClassroom = async (classroom: Omit<Classroom, 'id'>): Promise<Classroom | null> => {
    const { data, error } = await supabase.from('classrooms').insert(classroom).select().single()
    if (error) { console.error('saveClassroom:', error); return null }
    return data
}

export const updateClassroom = async (id: string, updates: Partial<Classroom>): Promise<Classroom | null> => {
    const { data, error } = await supabase.from('classrooms').update(updates).eq('id', id).select().single()
    if (error) { console.error('updateClassroom:', error); return null }
    return data
}

export const deleteClassroom = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('classrooms').delete().eq('id', id)
    if (error) { console.error('deleteClassroom:', error); return false }
    return true
}

// ============================================================
// DISCIPLINES
// ============================================================

export const getDisciplines = async (courseId?: string): Promise<Discipline[]> => {
    let query = supabase.from('disciplines').select('*').order('name')
    if (courseId) query = query.eq('course_id', courseId)
    const { data, error } = await query
    if (error) { console.error('getDisciplines:', error); return [] }
    return data ?? []
}

export const saveDiscipline = async (discipline: Omit<Discipline, 'id'>): Promise<Discipline | null> => {
    const { data, error } = await supabase.from('disciplines').insert(discipline).select().single()
    if (error) { console.error('saveDiscipline:', error); return null }
    return data
}

export const updateDiscipline = async (id: string, updates: Partial<Discipline>): Promise<Discipline | null> => {
    const { data, error } = await supabase.from('disciplines').update(updates).eq('id', id).select().single()
    if (error) { console.error('updateDiscipline:', error); return null }
    return data
}

export const deleteDiscipline = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('disciplines').delete().eq('id', id)
    if (error) { console.error('deleteDiscipline:', error); return false }
    return true
}

// ============================================================
// MODULES
// ============================================================

export const getModules = async (disciplineId?: string): Promise<Module[]> => {
    let query = supabase.from('modules').select('*').order('name')
    if (disciplineId) query = query.eq('discipline_id', disciplineId)
    const { data, error } = await query
    if (error) { console.error('getModules:', error); return [] }
    return (data ?? []).map(m => ({
        ...m,
        sessionsRequired: Math.floor(m.total_hours / m.block_duration)
    }))
}

export const saveModule = async (mod: Omit<Module, 'id' | 'sessionsRequired'>): Promise<Module | null> => {
    const { data, error } = await supabase.from('modules').insert(mod).select().single()
    if (error) { console.error('saveModule:', error); return null }
    return { ...data, sessionsRequired: Math.floor(data.total_hours / data.block_duration) }
}

export const updateModule = async (id: string, updates: Partial<Module>): Promise<Module | null> => {
    const { sessionsRequired: _, ...payload } = updates // strip computed field
    const { data, error } = await supabase.from('modules').update(payload).eq('id', id).select().single()
    if (error) { console.error('updateModule:', error); return null }
    return { ...data, sessionsRequired: Math.floor(data.total_hours / data.block_duration) }
}

export const deleteModule = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('modules').delete().eq('id', id)
    if (error) { console.error('deleteModule:', error); return false }
    return true
}

// ============================================================
// TIMETABLE SLOTS
// ============================================================

export const getTimetableSlots = async (schoolId: string): Promise<TimetableSlot[]> => {
    const { data, error } = await supabase
        .from('timetable_slots')
        .select('*')
        .eq('school_id', schoolId)
        .order('day')
        .order('start_time')
    if (error) { console.error('getTimetableSlots:', error); return [] }
    return data ?? []
}

// ============================================================
// SCHEDULED SESSIONS
// ============================================================

export const getScheduledSessions = async (classId?: string): Promise<ScheduledSession[]> => {
    let query = supabase.from('scheduled_sessions').select('*')
    if (classId) query = query.eq('class_id', classId)
    const { data, error } = await query
    if (error) { console.error('getScheduledSessions:', error); return [] }
    return data ?? []
}

export const saveScheduledSessions = async (sessions: Omit<ScheduledSession, 'id' | 'created_at'>[]): Promise<boolean> => {
    const { error } = await supabase.from('scheduled_sessions').insert(sessions)
    if (error) { console.error('saveScheduledSessions:', error); return false }
    return true
}

export const clearScheduledSessions = async (classId: string): Promise<boolean> => {
    const { error } = await supabase.from('scheduled_sessions').delete().eq('class_id', classId)
    if (error) { console.error('clearScheduledSessions:', error); return false }
    return true
}

// ============================================================
// MODULE PROGRESS
// ============================================================

export const getModuleProgress = async (classId: string): Promise<ModuleProgress[]> => {
    const { data, error } = await supabase
        .from('module_progress')
        .select('*')
        .eq('class_id', classId)
    if (error) { console.error('getModuleProgress:', error); return [] }
    return data ?? []
}

export const upsertModuleProgress = async (progress: ModuleProgress): Promise<boolean> => {
    const { error } = await supabase
        .from('module_progress')
        .upsert(progress, { onConflict: 'module_id,class_id' })
    if (error) { console.error('upsertModuleProgress:', error); return false }
    return true
}
