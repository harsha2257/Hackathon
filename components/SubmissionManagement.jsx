import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { FileText, Download, Eye, User, Calendar, Filter, Search } from "lucide-react";
import { useState, useEffect } from "react";
import { submissionService, fileService } from "../lib/localStorage.js";
import { toast } from "sonner";

export function SubmissionManagement() {
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = () => {
    const allSubmissions = submissionService.getAll();
    setSubmissions(allSubmissions);
  };

  const handleStatusChange = (submissionId, newStatus) => {
    submissionService.update(submissionId, { status: newStatus });
    toast.success(`Submission ${newStatus}`);
    loadSubmissions();
  };

  const handleDownload = (submission) => {
    if (submission.fileData && submission.fileName) {
      fileService.downloadFile(submission.fileData, submission.fileName);
      toast.success("File downloaded");
    } else {
      toast.error("No file available for download");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "accepted":
        return "default";
      case "under-review":
        return "secondary";
      case "pending":
        return "outline";
      case "rejected":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "under-review":
        return "Under Review";
      case "pending":
        return "Pending";
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const filteredSubmissions = submissions.filter((submission) => {
    const matchesStatus = selectedStatus === "all" || submission.status === selectedStatus;
    const title = (submission.title || "").toLowerCase();
    const authorMatch = (submission.authors || []).some((a) =>
      (a.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesSearch =
      !searchTerm ||
      title.includes(searchTerm.toLowerCase()) ||
      authorMatch;
    return matchesStatus && matchesSearch;
  });

  const statusCounts = {
    all: submissions.length,
    pending: submissions.filter((s) => s.status === "pending").length,
    "under-review": submissions.filter((s) => s.status === "under-review").length,
    accepted: submissions.filter((s) => s.status === "accepted").length,
    rejected: submissions.filter((s) => s.status === "rejected").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Submission Management</h2>
          <p className="text-muted-foreground">Review and manage paper submissions</p>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{statusCounts.all}</div>
            <p className="text-xs text-muted-foreground">All submissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pending</CardTitle>
            <Eye className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{statusCounts.pending}</div>
            <p className="text-xs text-muted-foreground">Not yet reviewed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Under Review</CardTitle>
            <Eye className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{statusCounts["under-review"]}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Accepted</CardTitle>
            <FileText className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{statusCounts.accepted}</div>
            <p className="text-xs text-muted-foreground">Ready for publication</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Rejected</CardTitle>
            <FileText className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{statusCounts.rejected}</div>
            <p className="text-xs text-muted-foreground">Not accepted</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search submissions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
            </div>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Submissions</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under-review">Under Review</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Submissions List */}
      <div className="space-y-4">
        {filteredSubmissions.map((submission) => (
          <Card key={submission.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{submission.title}</CardTitle>
                  <CardDescription className="mt-1">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center space-x-1">
                        <User className="h-3 w-3" />
                        <span>{(submission.authors || []).map((a) => a.name).join(", ")}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(submission.submittedAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={getStatusColor(submission.status)}>
                    {getStatusLabel(submission.status)}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="grid gap-2 md:grid-cols-2">
                  <div>
                    <p className="text-sm">Conference</p>
                    <p className="text-sm text-muted-foreground">{submission.conferenceName}</p>
                  </div>
                  <div>
                    <p className="text-sm">Track</p>
                    <p className="text-sm text-muted-foreground">{submission.track}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm">Authors</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {(submission.authors || []).map((author, index) => (
                      <Badge key={index} variant="outline">
                        {author.name} {author.isCorresponding && "(Corr.)"}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm">Abstract</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{submission.abstract}</p>
                </div>

                <div>
                  <p className="text-sm">Keywords</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(submission.keywords || []).map((keyword, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center space-x-1"
                      onClick={() => handleDownload(submission)}
                    >
                      <Download className="h-3 w-3" />
                      <span>Download</span>
                    </Button>
                  </div>

                  <div className="flex space-x-2">
                    {submission.status === "pending" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusChange(submission.id, "under-review")}
                        >
                          Start Review
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleStatusChange(submission.id, "rejected")}
                        >
                          Reject
                        </Button>
                        <Button size="sm" onClick={() => handleStatusChange(submission.id, "accepted")}>
                          Accept
                        </Button>
                      </>
                    )}
                    {submission.status === "under-review" && (
                      <>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleStatusChange(submission.id, "rejected")}
                        >
                          Reject
                        </Button>
                        <Button size="sm" onClick={() => handleStatusChange(submission.id, "accepted")}>
                          Accept
                        </Button>
                      </>
                    )}
                    {(submission.status === "accepted" || submission.status === "rejected") && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusChange(submission.id, "under-review")}
                      >
                        Revert to Review
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSubmissions.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3>No submissions found</h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedStatus !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "No submissions have been received yet"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
