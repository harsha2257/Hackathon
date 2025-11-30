import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { FileText, Calendar, Clock, CheckCircle, AlertCircle, Eye, Download, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { submissionService, conferenceService, userService, fileService } from "../lib/localStorage.js";
import { toast } from "sonner";

export function ParticipantDashboard() {
  const [mySubmissions, setMySubmissions] = useState([]);
  const [upcomingConferences, setUpcomingConferences] = useState([]);
  const [stats, setStats] = useState({
    totalSubmissions: 0,
    acceptedPapers: 0,
    pendingReviews: 0,
    upcomingDeadlines: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const userEmail = userService.getCurrentUser();
    const submissions = submissionService.getByEmail(userEmail);
    const allConferences = conferenceService.getAll();

    const acceptedPapers = submissions.filter((s) => s.status === "accepted").length;
    const pendingReviews = submissions.filter((s) => s.status === "pending" || s.status === "under-review").length;

    const today = new Date();
    const upcoming = allConferences
      .filter((conf) => {
        const deadline = new Date(conf.submissionDeadline);
        return conf.status === "upcoming" && deadline > today;
      })
      .slice(0, 3);

    setStats({
      totalSubmissions: submissions.length,
      acceptedPapers,
      pendingReviews,
      upcomingDeadlines: upcoming.length,
    });

    setMySubmissions(submissions);
    setUpcomingConferences(upcoming);
  };

  const handleDownload = (submission) => {
    if (submission.fileData && submission.fileName) {
      fileService.downloadFile(submission.fileData, submission.fileName);
      toast.success("File downloaded");
    } else {
      toast.error("No file available for download");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "accepted":
        return (
          <Badge variant="default">
            <CheckCircle className="h-3 w-3 mr-1" />
            Accepted
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="outline">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "under-review":
        return (
          <Badge variant="secondary">
            <Eye className="h-3 w-3 mr-1" />
            Under Review
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const statCards = [
    { title: "Total Submissions", value: String(stats.totalSubmissions), description: "Papers submitted", icon: FileText, color: "text-blue-500" },
    { title: "Accepted Papers", value: String(stats.acceptedPapers), description: "Successfully accepted", icon: CheckCircle, color: "text-green-500" },
    { title: "Pending Reviews", value: String(stats.pendingReviews), description: "Awaiting decision", icon: Clock, color: "text-orange-500" },
    { title: "Upcoming Deadlines", value: String(stats.upcomingDeadlines), description: "Open for submission", icon: Calendar, color: "text-purple-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2>Participant Dashboard</h2>
        <p className="text-muted-foreground">Track your submissions and discover conferences</p>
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
          <CardDescription>Get started with common tasks</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <Button variant="outline" className="justify-start">
            <Plus className="h-4 w-4 mr-2" />
            Submit New Paper
          </Button>
          <Button variant="outline" className="justify-start">
            <Eye className="h-4 w-4 mr-2" />
            Browse Conferences
          </Button>
          <Button variant="outline" className="justify-start">
            <Calendar className="h-4 w-4 mr-2" />
            View Deadlines
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Submissions</CardTitle>
            <CardDescription>Your recent paper submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {mySubmissions.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">
                  No submissions yet. Submit your first paper to get started.
                </p>
                <Button variant="outline" className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Submit Paper
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {mySubmissions.slice(0, 5).map((submission) => (
                  <div key={submission.id} className="space-y-2 p-3 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm line-clamp-1">{submission.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{submission.conferenceName}</p>
                        <p className="text-xs text-muted-foreground">
                          Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                      {getStatusBadge(submission.status)}
                    </div>
                    <div className="flex space-x-2 pt-2 border-t">
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => handleDownload(submission)}>
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Conferences</CardTitle>
            <CardDescription>Open for submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingConferences.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">No upcoming conferences available.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingConferences.map((conference) => {
                  const daysUntilDeadline = Math.ceil(
                    (new Date(conference.submissionDeadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <div key={conference.id} className="p-3 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm">{conference.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(conference.startDate).toLocaleDateString()} -{" "}
                            {new Date(conference.endDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {daysUntilDeadline} days until deadline
                          </span>
                        </div>
                        <Button variant="outline" size="sm">Submit Paper</Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {mySubmissions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Submission Activity</CardTitle>
            <CardDescription>Overview of your submission progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Acceptance Rate</span>
                  <span className="text-sm text-muted-foreground">
                    {stats.totalSubmissions > 0
                      ? Math.round((stats.acceptedPapers / stats.totalSubmissions) * 100)
                      : 0}
                    %
                  </span>
                </div>
                <Progress
                  value={
                    stats.totalSubmissions > 0
                      ? (stats.acceptedPapers / stats.totalSubmissions) * 100
                      : 0
                  }
                />
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">{stats.acceptedPapers} Accepted</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">{stats.pendingReviews} Pending</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">{stats.totalSubmissions} Total</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
