import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card.jsx";
import { Button } from "./ui/button.jsx";
import { Badge } from "./ui/badge.jsx";
import { Input } from "./ui/input.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select.jsx";
import { Calendar, MapPin, FileText, Search, Filter, Clock, Eye } from "lucide-react";
import { useState, useEffect } from "react";
// IMPORTANT: add .js extension for Vite/ESM
import { conferenceService, submissionService } from "../lib/localStorage.js";

export function ConferenceBrowser() {
  const [conferences, setConferences] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadConferences();
  }, []);

  const loadConferences = () => {
    const allConferences = conferenceService.getAll();
    setConferences(allConferences);
  };

  const filteredConferences = conferences.filter((conference) => {
    const title = (conference.title || "").toLowerCase();
    const desc = (conference.description || "").toLowerCase();
    const loc = (conference.location || "").toLowerCase();
    const q = searchTerm.toLowerCase();

    const matchesSearch =
      title.includes(q) || desc.includes(q) || loc.includes(q);

    const matchesStatus = statusFilter === "all" || conference.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getDaysUntilDeadline = (deadline) => {
    if (!deadline) return NaN;
    const days = Math.ceil(
      (new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return days;
  };

  const getSubmissionCount = (conferenceId) => {
    return submissionService.getByConference(conferenceId).length;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2>Browse Conferences</h2>
        <p className="text-muted-foreground">Discover and explore academic conferences</p>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1 flex items-center space-x-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conferences by name, location, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Conferences</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="ongoing">Ongoing</SelectItem>
                <SelectItem value="past">Past</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Conference Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Conferences</CardTitle>
            <Calendar className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{conferences.length}</div>
            <p className="text-xs text-muted-foreground">Available to browse</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {conferences.filter((c) => c.status === "upcoming").length}
            </div>
            <p className="text-xs text-muted-foreground">Open for submissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Submissions</CardTitle>
            <FileText className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{submissionService.getAll().length}</div>
            <p className="text-xs text-muted-foreground">Across all conferences</p>
          </CardContent>
        </Card>
      </div>

      {/* Conference List */}
      <div className="space-y-4">
        {filteredConferences.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3>No conferences found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== "all"
                    ? "Try adjusting your search or filter criteria"
                    : "No conferences available at the moment"}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredConferences.map((conference) => {
            const daysUntilDeadline = getDaysUntilDeadline(conference.submissionDeadline);
            const submissionCount = getSubmissionCount(conference.id);
            const isDeadlinePassed = Number.isNaN(daysUntilDeadline) ? false : daysUntilDeadline < 0;
            const tracks = Array.isArray(conference.tracks) ? conference.tracks : [];

            return (
              <Card key={conference.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <CardTitle>{conference.title}</CardTitle>
                        <Badge
                          variant={
                            conference.status === "upcoming"
                              ? "default"
                              : conference.status === "ongoing"
                              ? "secondary"
                              : "outline"
                          }
                        >
                          {conference.status}
                        </Badge>
                        {conference.status === "upcoming" && !isDeadlinePassed && (
                          <Badge variant="outline" className="bg-green-50 text-green-700">
                            Open for Submissions
                          </Badge>
                        )}
                        {isDeadlinePassed && conference.status === "upcoming" && (
                          <Badge variant="outline" className="bg-red-50 text-red-700">
                            Deadline Passed
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="mt-2">
                        {conference.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm">
                            {new Date(conference.startDate).toLocaleDateString()} -{" "}
                            {new Date(conference.endDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm">{conference.location}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm">{submissionCount} submissions</p>
                      </div>
                    </div>

                    <div className="p-4 bg-muted rounded-lg">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <p className="text-sm">Submission Deadline</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(conference.submissionDeadline).toLocaleDateString()}
                          </p>
                          {!isDeadlinePassed && conference.status === "upcoming" && !Number.isNaN(daysUntilDeadline) && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {daysUntilDeadline} days remaining
                            </p>
                          )}
                        </div>
                        {tracks.length > 0 && (
                          <div>
                            <p className="text-sm mb-2">Available Tracks</p>
                            <div className="flex flex-wrap gap-1">
                              {tracks.slice(0, 3).map((track, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {track}
                                </Badge>
                              ))}
                              {tracks.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{tracks.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-3 w-3 mr-2" />
                          View Details
                        </Button>
                      </div>
                      <div className="flex space-x-2">
                        {conference.status === "upcoming" && !isDeadlinePassed && (
                          <Button size="sm">Submit Paper</Button>
                        )}
                        {conference.status === "ongoing" && (
                          <Button variant="outline" size="sm">Register</Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
