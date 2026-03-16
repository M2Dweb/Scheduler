-- ============================================================
-- Vocational School Timetable — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- CORE ENTITIES
-- ============================================================

CREATE TABLE schools (
    id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL
);

CREATE TABLE courses (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name      TEXT NOT NULL,
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE
);

CREATE TABLE classes (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name      TEXT NOT NULL,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE teachers (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name      TEXT NOT NULL,
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE
);

CREATE TABLE classrooms (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name      TEXT NOT NULL,
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE
);

-- ============================================================
-- CURRICULUM
-- ============================================================

CREATE TABLE disciplines (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name      TEXT NOT NULL,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE modules (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name           TEXT NOT NULL,
    discipline_id  UUID NOT NULL REFERENCES disciplines(id) ON DELETE CASCADE,
    total_hours    INT  NOT NULL CHECK (total_hours > 0),
    block_duration INT  NOT NULL CHECK (block_duration > 0),
    teacher_id     UUID REFERENCES teachers(id) ON DELETE SET NULL,
    classroom_id   UUID REFERENCES classrooms(id) ON DELETE SET NULL
);

-- ============================================================
-- TIMETABLE STRUCTURE
-- ============================================================

CREATE TABLE timetable_slots (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day        TEXT NOT NULL,  -- 'Monday', 'Tuesday', ...
    start_time TIME NOT NULL,
    end_time   TIME NOT NULL,
    school_id  UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    UNIQUE (day, start_time, school_id)
);

-- ============================================================
-- SCHEDULED OUTPUT
-- ============================================================

CREATE TABLE scheduled_sessions (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id    UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    class_id     UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    teacher_id   UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
    slot_id      UUID NOT NULL REFERENCES timetable_slots(id) ON DELETE CASCADE,
    created_at   TIMESTAMPTZ DEFAULT now()
);

-- Prevent hard conflicts
CREATE UNIQUE INDEX no_teacher_double_booking
    ON scheduled_sessions (teacher_id, slot_id);

CREATE UNIQUE INDEX no_classroom_double_booking
    ON scheduled_sessions (classroom_id, slot_id);

CREATE UNIQUE INDEX no_class_double_booking
    ON scheduled_sessions (class_id, slot_id);

-- ============================================================
-- MODULE PROGRESS TRACKING
-- ============================================================

CREATE TABLE module_progress (
    module_id          UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    class_id           UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    completed_sessions INT  NOT NULL DEFAULT 0,
    remaining_sessions INT  NOT NULL DEFAULT 0,
    PRIMARY KEY (module_id, class_id)
);

-- ============================================================
-- USER → SCHOOL MAPPING (for multi-tenancy)
-- ============================================================

CREATE TABLE user_schools (
    user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    school_id UUID NOT NULL REFERENCES schools(id)    ON DELETE CASCADE,
    role      TEXT NOT NULL DEFAULT 'admin',  -- 'admin' | 'viewer'
    PRIMARY KEY (user_id, school_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE schools           ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses           ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE classrooms        ENABLE ROW LEVEL SECURITY;
ALTER TABLE disciplines       ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules           ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable_slots   ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduled_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE module_progress   ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_schools      ENABLE ROW LEVEL SECURITY;

-- Helper function: returns the school_id(s) the current user belongs to
CREATE OR REPLACE FUNCTION current_user_school_ids()
RETURNS SETOF UUID LANGUAGE sql STABLE AS $$
    SELECT school_id FROM user_schools WHERE user_id = auth.uid();
$$;

-- schools: user can see/edit their own school
CREATE POLICY schools_policy ON schools
    USING (id IN (SELECT current_user_school_ids()));

-- courses: scoped to user's school
CREATE POLICY courses_policy ON courses
    USING (school_id IN (SELECT current_user_school_ids()));

-- classes: scoped via course → school
CREATE POLICY classes_policy ON classes
    USING (course_id IN (
        SELECT id FROM courses WHERE school_id IN (SELECT current_user_school_ids())
    ));

-- teachers
CREATE POLICY teachers_policy ON teachers
    USING (school_id IN (SELECT current_user_school_ids()));

-- classrooms
CREATE POLICY classrooms_policy ON classrooms
    USING (school_id IN (SELECT current_user_school_ids()));

-- disciplines: scoped via course → school
CREATE POLICY disciplines_policy ON disciplines
    USING (course_id IN (
        SELECT id FROM courses WHERE school_id IN (SELECT current_user_school_ids())
    ));

-- modules: scoped via discipline → course → school
CREATE POLICY modules_policy ON modules
    USING (discipline_id IN (
        SELECT d.id FROM disciplines d
        JOIN courses c ON c.id = d.course_id
        WHERE c.school_id IN (SELECT current_user_school_ids())
    ));

-- timetable_slots
CREATE POLICY timetable_slots_policy ON timetable_slots
    USING (school_id IN (SELECT current_user_school_ids()));

-- scheduled_sessions: scoped via class → course → school
CREATE POLICY scheduled_sessions_policy ON scheduled_sessions
    USING (class_id IN (
        SELECT cl.id FROM classes cl
        JOIN courses co ON co.id = cl.course_id
        WHERE co.school_id IN (SELECT current_user_school_ids())
    ));

-- module_progress: scoped via module → discipline → course → school
CREATE POLICY module_progress_policy ON module_progress
    USING (module_id IN (
        SELECT m.id FROM modules m
        JOIN disciplines d ON d.id = m.discipline_id
        JOIN courses c ON c.id = d.course_id
        WHERE c.school_id IN (SELECT current_user_school_ids())
    ));

-- user_schools: users can only see their own row
CREATE POLICY user_schools_policy ON user_schools
    USING (user_id = auth.uid());

-- ============================================================
-- GRANT INSERT/UPDATE/DELETE THROUGH SAME POLICIES
-- ============================================================

CREATE POLICY schools_insert ON schools FOR INSERT
    WITH CHECK (id IN (SELECT current_user_school_ids()));

CREATE POLICY courses_insert ON courses FOR INSERT
    WITH CHECK (school_id IN (SELECT current_user_school_ids()));

CREATE POLICY classes_insert ON classes FOR INSERT
    WITH CHECK (course_id IN (
        SELECT id FROM courses WHERE school_id IN (SELECT current_user_school_ids())
    ));

CREATE POLICY teachers_insert ON teachers FOR INSERT
    WITH CHECK (school_id IN (SELECT current_user_school_ids()));

CREATE POLICY classrooms_insert ON classrooms FOR INSERT
    WITH CHECK (school_id IN (SELECT current_user_school_ids()));

CREATE POLICY disciplines_insert ON disciplines FOR INSERT
    WITH CHECK (course_id IN (
        SELECT id FROM courses WHERE school_id IN (SELECT current_user_school_ids())
    ));

CREATE POLICY modules_insert ON modules FOR INSERT
    WITH CHECK (discipline_id IN (
        SELECT d.id FROM disciplines d
        JOIN courses c ON c.id = d.course_id
        WHERE c.school_id IN (SELECT current_user_school_ids())
    ));

CREATE POLICY timetable_slots_insert ON timetable_slots FOR INSERT
    WITH CHECK (school_id IN (SELECT current_user_school_ids()));

CREATE POLICY scheduled_sessions_insert ON scheduled_sessions FOR INSERT
    WITH CHECK (class_id IN (
        SELECT cl.id FROM classes cl
        JOIN courses co ON co.id = cl.course_id
        WHERE co.school_id IN (SELECT current_user_school_ids())
    ));

CREATE POLICY module_progress_insert ON module_progress FOR INSERT
    WITH CHECK (module_id IN (
        SELECT m.id FROM modules m
        JOIN disciplines d ON d.id = m.discipline_id
        JOIN courses c ON c.id = d.course_id
        WHERE c.school_id IN (SELECT current_user_school_ids())
    ));

-- ============================================================
-- FUNCTION: Register a new user and create their school
-- Called from the frontend after Supabase auth signup
-- ============================================================
CREATE OR REPLACE FUNCTION register_user_school(school_name TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    new_school_id UUID;
BEGIN
    INSERT INTO schools (name) VALUES (school_name) RETURNING id INTO new_school_id;
    INSERT INTO user_schools (user_id, school_id, role)
        VALUES (auth.uid(), new_school_id, 'admin');
    RETURN new_school_id;
END;
$$;
