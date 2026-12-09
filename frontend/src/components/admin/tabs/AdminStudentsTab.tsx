import { useState, useMemo, useEffect } from "react";
import { Search, Trash2 } from "lucide-react";
import { Pagination } from "../../ui/Pagination";

interface AdminStudentsTabProps {
  students: any[];
  onDeleteStudent: (id: string, name: string) => void;
}

export function AdminStudentsTab({ students, onDeleteStudent }: AdminStudentsTabProps) {
  const [searchStudent, setSearchStudent] = useState("");
  const [filterStudentLevel, setFilterStudentLevel] = useState<string>("all");
  const [filterStudentRole, setFilterStudentRole] = useState<string>("all");
  const [studentPage, setStudentPage] = useState(1);
  const studentsPerPage = 8;

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = searchStudent.toLowerCase().trim();
      const matchesSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.topic?.toLowerCase().includes(q);
      const matchesLevel =
        filterStudentLevel === "all" ||
        (s.level || "Beginner").toLowerCase() === filterStudentLevel.toLowerCase();
      const matchesRole =
        filterStudentRole === "all" ||
        (s.role || "student").toLowerCase() === filterStudentRole.toLowerCase();
      return matchesSearch && matchesLevel && matchesRole;
    });
  }, [students, searchStudent, filterStudentLevel, filterStudentRole]);

  const totalStudentPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1;

  const paginatedStudents = useMemo(() => {
    const start = (studentPage - 1) * studentsPerPage;
    return filteredStudents.slice(start, start + studentsPerPage);
  }, [filteredStudents, studentPage, studentsPerPage]);

  useEffect(() => {
    setStudentPage(1);
  }, [searchStudent, filterStudentLevel, filterStudentRole]);

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search students by name, email, or track..."
              value={searchStudent}
              onChange={(e) => setSearchStudent(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Level Filter */}
          <select
            value={filterStudentLevel}
            onChange={(e) => setFilterStudentLevel(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 cursor-pointer"
          >
            <option value="all">All Skill Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          {/* Role Filter */}
          <select
            value={filterStudentRole}
            onChange={(e) => setFilterStudentRole(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 cursor-pointer"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="admin">Administrators</option>
          </select>
        </div>

        <span className="text-xs text-slate-500 self-start md:self-center shrink-0">
          Showing {filteredStudents.length} of {students.length} accounts
        </span>
      </div>

      {/* Table Container */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
              <tr>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Learning Track</th>
                <th className="px-4 py-3">Skill Level</th>
                <th className="px-4 py-3">Streak</th>
                <th className="px-4 py-3">Quizzes Taken</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-500">
                    No students found matching your filters.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">{s.name}</td>
                    <td className="px-4 py-3 text-slate-600">{s.email}</td>
                    <td className="px-4 py-3 text-slate-700">{s.topic || "Computer Science"}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 text-[11px] font-medium bg-indigo-50 text-indigo-700 rounded-md">
                        {s.level || "Beginner"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{s.streakDays} days</td>
                    <td className="px-4 py-3 text-slate-600">{s.quizzesCount || 0}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md ${
                          s.role === "admin"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {s.role || "student"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {s.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => onDeleteStudent(s.id, s.name)}
                          className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={studentPage}
          totalPages={totalStudentPages}
          onPageChange={setStudentPage}
          totalItems={filteredStudents.length}
          itemsPerPage={studentsPerPage}
          itemName="students"
        />
      </div>
    </div>
  );
}
