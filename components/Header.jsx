import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  Calendar, 
  FileText, 
  Users, 
  LogOut, 
  Bell,
  User
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export function Header({ currentView, onViewChange, userRole }) {
  const { logout } = useAuth();
  const isAdmin = userRole === "admin";

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          
          {/* LEFT SIDE LOGO + NAVIGATION */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Calendar className="h-8 w-8 text-primary" />
              <h1 className="text-xl text-primary">ConferenceHub</h1>
            </div>

            {/* NAVIGATION */}
            <nav className="hidden md:flex items-center space-x-6">
              {/* Dashboard Button */}
              <Button
                variant={currentView === "dashboard" ? "default" : "ghost"}
                onClick={() => onViewChange("dashboard")}
                className="flex items-center space-x-2"
              >
                <User className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>

              {/* ADMIN NAVIGATION */}
              {isAdmin ? (
                <>
                  <Button
                    variant={currentView === "conferences" ? "default" : "ghost"}
                    onClick={() => onViewChange("conferences")}
                    className="flex items-center space-x-2"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Conferences</span>
                  </Button>

                  <Button
                    variant={currentView === "submissions" ? "default" : "ghost"}
                    onClick={() => onViewChange("submissions")}
                    className="flex items-center space-x-2"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Submissions</span>
                  </Button>

                  <Button
                    variant={currentView === "reviews" ? "default" : "ghost"}
                    onClick={() => onViewChange("reviews")}
                    className="flex items-center space-x-2"
                  >
                    <Users className="h-4 w-4" />
                    <span>Reviews</span>
                  </Button>
                </>
              ) : (
                /* PARTICIPANT NAVIGATION */
                <>
                  <Button
                    variant={currentView === "browse" ? "default" : "ghost"}
                    onClick={() => onViewChange("browse")}
                    className="flex items-center space-x-2"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Browse Conferences</span>
                  </Button>

                  <Button
                    variant={currentView === "submit" ? "default" : "ghost"}
                    onClick={() => onViewChange("submit")}
                    className="flex items-center space-x-2"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Submit Paper</span>
                  </Button>

                  <Button
                    variant={currentView === "my-submissions" ? "default" : "ghost"}
                    onClick={() => onViewChange("my-submissions")}
                    className="flex items-center space-x-2"
                  >
                    <FileText className="h-4 w-4" />
                    <span>My Submissions</span>
                  </Button>
                </>
              )}
            </nav>
          </div>

          {/* RIGHT SIDE (Notifications + Role Badge + Logout) */}
          <div className="flex items-center space-x-4">
            {/* Notification Icon */}
            <Button variant="ghost" size="sm">
              <Bell className="h-4 w-4" />
            </Button>

            {/* Role Badge (NO SWITCH BUTTON anymore) */}
            <Badge variant={isAdmin ? "default" : "secondary"}>
              {isAdmin ? "Admin" : "Participant"}
            </Badge>

            {/* Logout Button */}
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>

        </div>
      </div>
    </header>
  );
}
