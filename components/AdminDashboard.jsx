import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Calendar, FileText, Users, CheckCircle, Clock, Plus, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { conferenceService, submissionService } from "../lib/localStorage.js";

export function AdminDashboard() {
  const [stats, setStats] = useState({
    activeConferences: 0,
    totalSubmissions: 0,
    pendingReviews: 0,
    acceptedSubmissions: 0,
  });

  const [recentConferences, setRecentConferences] = useState([]);
  const [recentSubmissions, setRecentSubmissions] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const conferences = conferenceService.getAll();
    const submissions = submissionService.getAll();

    const activeConferences = conferences.filter(
      (c) => c.status === "upcoming" || c.status === "ongoing"
    ).length;
    const pendingReviews = submissions.filter((s) => s.status === "pending").length;
    const acceptedSubmissions = submissions.filter((s) => s.status === "accepted").length;

    setStats({
      activeConferences,
      totalSubmissions: submissions.length,
      pendingReviews,
      acceptedSubmissions,
    });

    const sortedConferences = [...conferences]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3)
      .map((conf) => ({
        id: conf.id,
        name: conf.title,
        date: `${new Date(conf.startDate).toLocaleDateString()} - ${new Date(
          conf.endDate
        ).toLocaleDateString()}`,
        submissions: submissionService.getByConference(conf.id).length,
        status: conf.status,
        deadline: conf.submissionDeadline,
      }));

    setRecentConferences(sortedConferences);

    const sortedSubmissions = [...submissions]
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .slice(0, 5)
      .map((sub) => ({
        id: sub.id,
        title: sub.title,
        author: (sub.authors && sub.authors[0] && sub.authors[0].name) || "Unknown",
        conference: sub.conferenceName,
        submittedDate: new Date(sub.submittedAt).toLocaleDateString(),
        status: sub.status,
      }));

    setRecentSubmissions(sortedSubmissions);
  };

  const statCards = [
    { title: "Active Conferences", value: String(stats.activeConferences), description: "Currently managed", icon: Calendar, color: "text-blue-500" },
    { title: "Total Submissions", value: String(stats.totalSubmissions), description: "Across all conferences", icon: FileText, color: "text-green-500" },
    { title: "Pending Reviews", value: String(stats.pendingReviews), description: "Awaiting peer review", icon: Clock, color: "text-orange-500" },
    { title: "Accepted Papers", value: String(stats.acceptedSubmissions), description: "Ready for publication", icon: CheckCircle, color: "text-purple-500" },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case "upcoming":
        return <Badge variant="default">Upcoming</Badge>;
      case "ongoing":
        return <Badge variant="secondary">Ongoing</Badge>;
      case "past":
        return <Badge variant="outline">Past</Badge>;
      case "accepted":
        return <Badge variant="default">Accepted</Badge>;
      case "pending":
        return <Badge variant="outline">Pending</Badge>;
      case "under-review":
        return <Badge variant="secondary">Under Review</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const approxStoragePct = (() => {
    try {
      // Rough indicator only
      const usedBytes = new Blob(Object.values(localStorage)).size;
      const pct = (usedBytes / (5 * 1024 * 1024)) * 100; // assume 5MB quota
      return Math.min(100, Number(pct.toFixed(1)));
    } catch {
      return 0;
    }
  })();

  return (
    <div className="space-y-6">
      <div>
        <h2>Admin Dashboard</h2>
        <p className="text-muted-foreground">Manage conferences, submissions, and reviews</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <Button variant="outline" className="justify-start">
            <Plus className="h-4 w-4 mr-2" />
            Create Conference
          </Button>
          <Button variant="outline" className="justify-start">
            <Eye className="h-4 w-4 mr-2" />
            Review Submissions
          </Button>
          <Button variant="outline" className="justify-start">
            <Users className="h-4 w-4 mr-2" />
            Manage Reviewers
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Conferences</CardTitle>
            <CardDescription>Latest conference activities</CardDescription>
          </CardHeader>
          <CardContent>
            {recentConferences.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No conferences yet. Create your first conference to get started.
              </p>
            ) : (
              <div className="space-y-4">
                {recentConferences.map((conference) => (
                  <div key={conference.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p>{conference.name}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-muted-foreground">{conference.date}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{conference.submissions} submissions</span>
                      </div>
                    </div>
                    {getStatusBadge(conference.status)}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Submissions</CardTitle>
            <CardDescription>Latest paper submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSubmissions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No submissions yet.</p>
            ) : (
              <div className="space-y-4">
                {recentSubmissions.map((submission) => (
                  <div key={submission.id} className="space-y-2 p-3 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm line-clamp-1">{submission.title}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs text-muted-foreground">{submission.author}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{submission.submittedDate}</span>
                        </div>
                      </div>
                      {getStatusBadge(submission.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">{submission.conference}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
          <CardDescription>Platform health and performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Storage Usage</span>
                <span className="text-sm text-muted-foreground">{approxStoragePct}% of browser storage</span>
              </div>
              <Progress value={approxStoragePct} />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">All systems operational</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="text-sm">Last update: {new Date().toLocaleTimeString()}</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-purple-500" />
                <span className="text-sm">Local Storage Active</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
