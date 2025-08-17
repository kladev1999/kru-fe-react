import { Route, BrowserRouter as Router, Routes } from "react-router";
import { ScrollToTop } from "./components/common/ScrollToTop";
import AppLayout from "./layout/AppLayout";
import AttendanceManagement from "./pages/AttendanceManagement/AttendanceManagement";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import BehaviorDevelopmentLog from "./pages/BehaviorDevelopmentLog/BehaviorDevelopmentLog";
import Blank from "./pages/Blank";
import Calendar from "./pages/Calendar";
import BarChart from "./pages/Charts/BarChart";
import LineChart from "./pages/Charts/LineChart";
import Classroom from "./pages/Classroom/Classroom";
import Home from "./pages/Dashboard/Home";
import FormElements from "./pages/Forms/FormElements";
import Gradebook from "./pages/Gradebook/Gradebook";
import NotFound from "./pages/OtherPage/NotFound";
import StudentProfileManagement from "./pages/StudentProfileManagement/StudentProfileManagement";
import SubjectCRUD from "./pages/Subject/SubjectCRUD";
import BasicTables from "./pages/Tables/BasicTables";
import Alerts from "./pages/UiElements/Alerts";
import Avatars from "./pages/UiElements/Avatars";
import Badges from "./pages/UiElements/Badges";
import Buttons from "./pages/UiElements/Buttons";
import Images from "./pages/UiElements/Images";
import Videos from "./pages/UiElements/Videos";
import UserProfiles from "./pages/UserProfiles";
import TeacherWeeklySchedule from "./pages/WeeklySchedule/WeeklySchedule";

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Dashboard Layout */}
          <Route element={<AppLayout />}>
            <Route index path="/" element={<Home />} />

            {/* Others Page */}
            <Route path="/Classroom" element={<Classroom />} />
            <Route path="/Subject" element={<SubjectCRUD />} />
            <Route path="/WeeklySchedule" element={<TeacherWeeklySchedule />} />
            <Route path="/StudentProfileManagement" element={<StudentProfileManagement />} />
            <Route path="/BehaviorDevelopmentLog" element={<BehaviorDevelopmentLog />} />
            <Route path="/AttendanceManagement" element={<AttendanceManagement />} />
            <Route path="/Gradebook" element={<Gradebook />} />
            <Route path="/profile" element={<UserProfiles />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/blank" element={<Blank />} />

            {/* Forms */}
            <Route path="/form-elements" element={<FormElements />} />

            {/* Tables */}
            <Route path="/basic-tables" element={<BasicTables />} />

            {/* Ui Elements */}
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/avatars" element={<Avatars />} />
            <Route path="/badge" element={<Badges />} />
            <Route path="/buttons" element={<Buttons />} />
            <Route path="/images" element={<Images />} />
            <Route path="/videos" element={<Videos />} />

            {/* Charts */}
            <Route path="/line-chart" element={<LineChart />} />
            <Route path="/bar-chart" element={<BarChart />} />
          </Route>

          {/* Auth Layout */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
