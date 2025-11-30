import React, { useState, useEffect, useMemo } from "react";
import { AgGridReact } from "ag-grid-react";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import employeesJSON from "./data/employees.json";

/* ------------------------ */
/* Avatar Component */
/* ------------------------ */

const Avatar = ({ name }) => (
  <div className="avatar">
    <div className="avatar-circle">{name?.[0] || "?"}</div>
  </div>
);

/* ------------------------ */
/* Charts */
/* ------------------------ */

const ActivityLine = ({ data }) => (
  <ResponsiveContainer width="100%" height={200}>
    <LineChart data={data}>
      <XAxis dataKey="day" axisLine={false} tickLine={false} />
      <YAxis axisLine={false} tickLine={false} />
      <Tooltip />
      <Line
        type="monotone"
        dataKey="value"
        stroke="#ff8a65"
        strokeWidth={3}
        dot={{ r: 4 }}
      />
    </LineChart>
  </ResponsiveContainer>
);

const DeptBar = ({ data }) => (
  <ResponsiveContainer width="100%" height={160}>
    <BarChart data={data}>
      <XAxis dataKey="name" tickLine={false} axisLine={false} />
      <YAxis axisLine={false} tickLine={false} />
      <Tooltip />
      <Bar dataKey="value" fill="#7cc6ff" radius={[6, 6, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

const PerfPie = ({ data }) => {
  const COLORS = ["#ffb085", "#ffd8a8", "#bde0fe", "#c4f1be"];
  return (
    <ResponsiveContainer width="100%" height={160}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius={60} label>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Legend />
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

/* ------------------------ */
/* Main App */
/* ------------------------ */

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setEmployees(employeesJSON.employees);
  }, []);

  const columnDefs = useMemo(
    () => [
      { field: "id", headerName: "Id", width: 80 },
      { field: "firstName", headerName: "First Name", flex: 1 },
      { field: "lastName", headerName: "Last Name", flex: 1 },
      { field: "email", headerName: "Email", flex: 1.4 },
      { field: "department", headerName: "Department", flex: 1 },
      { field: "position", headerName: "Position", flex: 1 },
      {
        field: "salary",
        headerName: "Salary",
        width: 140,
        valueFormatter: ({ value }) => `₹${value.toLocaleString()}`,
      },
      { field: "hireDate", headerName: "Hire Date", width: 140 },
      { field: "age", headerName: "Age", width: 90 },
      { field: "performanceRating", headerName: "Rating", width: 110 },
    ],
    []
  );

  const filtered = useMemo(() => {
    if (!search) return employees;
    const q = search.toLowerCase();
    return employees.filter((e) =>
      Object.values(e).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [search, employees]);

  /* Generate Chart Data */

  const activityData = [
    { day: "Mon", value: 3200 },
    { day: "Tue", value: 1800 },
    { day: "Wed", value: 2000 },
    { day: "Thu", value: 3600 },
    { day: "Fri", value: 3500 },
    { day: "Sat", value: 3000 },
    { day: "Sun", value: 4800 },
  ];

  const departmentData = useMemo(() => {
    const map = {};
    employees.forEach((e) => {
      map[e.department] = (map[e.department] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [employees]);

  const performanceData = useMemo(() => {
    const map = {};
    employees.forEach((e) => {
      const r = Math.round(e.performanceRating);
      map[r] = (map[r] || 0) + 1;
    });
    return Object.entries(map).map(([r, c]) => ({ name: `R ${r}`, value: c }));
  }, [employees]);

  /* KPIs */
  const total = employees.length;
  const avgSalary = total
    ? Math.round(employees.reduce((a, b) => a + b.salary, 0) / total)
    : 0;
  const avgAge = total
    ? Math.round(employees.reduce((a, b) => a + b.age, 0) / total)
    : 0;
  const maxRating = total
    ? Math.max(...employees.map((e) => e.performanceRating))
    : 0;

  /* CSV Export */
  const exportCSV = () => {
    const cols = Object.keys(employees[0]);
    const csv = [
      cols.join(","),
      ...filtered.map((e) => cols.map((c) => e[c]).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "employees.csv";
    a.click();
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div>
          <Avatar name="Robert" />
          <div className="sb-name">Robert Grant</div>
          <div className="sb-role">Marketing Director</div>

          <nav className="sb-menu">
            <button className="active">Dashboard</button>
            <button>Insights</button>
            <button>Reports</button>
            <button>Channels</button>
          </nav>
        </div>

        <button className="logout">Log out</button>
      </aside>

      {/* Main */}
      <main className="content">
        {/* Top KPIs */}
        <section className="top-kpi-card">
          <div className="kpi">
            <div>Total Employees</div>
            <span>{total}</span>
          </div>
          <div className="kpi">
            <div>Avg Salary</div>
            <span>₹{avgSalary.toLocaleString()}</span>
          </div>
          <div className="kpi">
            <div>Avg Age</div>
            <span>{avgAge}</span>
          </div>
          <div className="kpi">
            <div>Top Perf</div>
            <span>{maxRating}</span>
          </div>

          <div className="search-export">
            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button onClick={exportCSV}>Export CSV</button>
          </div>
        </section>

        {/* Activity and Top Performers */}
        <section className="row">
          <div className="card flex2">
            <h3>Activity</h3>
            <ActivityLine data={activityData} />
          </div>

          <div className="card flex1">
            <h3>Top performers</h3>
            <div className="performer-list">
              {employees.slice(0, 5).map((e) => (
                <div className="performer" key={e.id}>
                  <Avatar name={e.firstName} />
                  <div>
                    <div>{e.firstName} {e.lastName}</div>
                    <small>@{e.firstName.toLowerCase()}</small>
                  </div>
                  <span className="perf-score">
                    {Math.round(e.performanceRating * 20)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Channels + Mini Charts */}
        <section className="row">
          <div className="card flex2">
            <h3>Channels</h3>
            <div className="channels">
              <div className="channel">Dribbble <span className="up">+2%</span></div>
              <div className="channel">Behance <span className="down">-7%</span></div>
              <div className="channel">Instagram <span className="up">+4%</span></div>
              <div className="channel">Pinterest <span className="up">+2%</span></div>
            </div>
          </div>

          <div className="card flex1 mini-charts">
            <div>
              <h3>By Department</h3>
              <DeptBar data={departmentData} />
            </div>
            <div>
              <h3>Performance</h3>
              <PerfPie data={performanceData} />
            </div>
          </div>
        </section>

        {/* AG Grid Table */}
        <section className="card">
          <h3>Employees</h3>
          <div className="ag-theme-alpine table-wrapper">
            <AgGridReact
              rowData={filtered}
              columnDefs={columnDefs}
              pagination={true}
              paginationPageSize={10}
              defaultColDef={{
                resizable: true,
                sortable: true,
                filter: true,
              }}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
