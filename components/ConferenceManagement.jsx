import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Calendar, MapPin, Users, Plus, Edit, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
// IMPORTANT: add .js extension
import { conferenceService, submissionService } from "../lib/localStorage.js";
import { toast } from "sonner";

export function ConferenceManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [conferences, setConferences] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    location: "",
    submissionDeadline: "",
    tracks: "",
    status: "upcoming",
  });

  useEffect(() => {
    loadConferences();
  }, []);

  const loadConferences = () => {
    const allConferences = conferenceService.getAll();
    setConferences(allConferences);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title || !formData.startDate || !formData.endDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    const tracksArray = formData.tracks
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    if (editingId) {
      conferenceService.update(editingId, {
        ...formData,
        tracks: tracksArray,
      });
      toast.success("Conference updated successfully!");
      setEditingId(null);
    } else {
      conferenceService.create({
        ...formData,
        tracks: tracksArray,
      });
      toast.success("Conference created successfully!");
    }

    setFormData({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      location: "",
      submissionDeadline: "",
      tracks: "",
      status: "upcoming",
    });
    setShowCreateForm(false);
    loadConferences();
  };

  const handleEdit = (conference) => {
    const tracks = Array.isArray(conference.tracks) ? conference.tracks : [];
    setFormData({
      title: conference.title || "",
      description: conference.description || "",
      startDate: conference.startDate || "",
      endDate: conference.endDate || "",
      location: conference.location || "",
      submissionDeadline: conference.submissionDeadline || "",
      tracks: tracks.join(", "),
      status: conference.status || "upcoming",
    });
    setEditingId(conference.id);
    setShowCreateForm(true);
  };

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this conference? This will also delete all associated submissions.")) {
      conferenceService.delete(id);
      toast.success("Conference deleted successfully");
      loadConferences();
    }
  };

  const getSubmissionCount = (conferenceId) => {
    return submissionService.getByConference(conferenceId).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Conference Management</h2>
          <p className="text-muted-foreground">Create and manage academic conferences</p>
        </div>
        <Button
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setEditingId(null);
            setFormData({
              title: "",
              description: "",
              startDate: "",
              endDate: "",
              location: "",
              submissionDeadline: "",
              tracks: "",
              status: "upcoming",
            });
          }}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>New Conference</span>
        </Button>
      </div>

      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? "Edit Conference" : "Create New Conference"}</CardTitle>
            <CardDescription>Set up a new academic conference</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label>Conference Name *</label>
                  <Input
                    placeholder="Enter conference name"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label>Location *</label>
                  <Input
                    placeholder="Conference location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label>Start Date *</label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label>End Date *</label>
                  <Input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label>Description</label>
                <Textarea
                  placeholder="Conference description and theme"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label>Submission Deadline *</label>
                  <Input
                    type="date"
                    value={formData.submissionDeadline}
                    onChange={(e) => setFormData({ ...formData, submissionDeadline: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label>Status</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="past">Past</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label>Tracks (comma-separated)</label>
                <Input
                  placeholder="e.g., Machine Learning, NLP, Computer Vision"
                  value={formData.tracks}
                  onChange={(e) => setFormData({ ...formData, tracks: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingId ? "Update Conference" : "Create Conference"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="conferences" className="w-full">
        <TabsList>
          <TabsTrigger value="conferences">Conferences</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="conferences" className="space-y-4">
          {conferences.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  No conferences yet. Create your first conference to get started.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {conferences.map((conference) => {
                const tracks = Array.isArray(conference.tracks) ? conference.tracks : [];
                return (
                  <Card key={conference.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center space-x-2">
                            <span>{conference.title}</span>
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
                          </CardTitle>
                          <CardDescription>{conference.description}</CardDescription>
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(conference)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(conference.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {new Date(conference.startDate).toLocaleDateString()} -{" "}
                            {new Date(conference.endDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{conference.location}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{getSubmissionCount(conference.id)} submissions</span>
                        </div>
                      </div>

                      <div className="mt-4">
                        <p className="text-sm">Submission Deadline</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(conference.submissionDeadline).toLocaleDateString()}
                        </p>
                      </div>

                      {tracks.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm mb-2">Tracks</p>
                          <div className="flex flex-wrap gap-2">
                            {tracks.map((track, idx) => (
                              <Badge key={idx} variant="outline">
                                {track}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Conference Performance</CardTitle>
                <CardDescription>Key metrics across all conferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm">Total Conferences</span>
                    <span>{conferences.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Total Submissions</span>
                    <span>{submissionService.getAll().length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Upcoming Conferences</span>
                    <span>{conferences.filter((c) => c.status === "upcoming").length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Ongoing Conferences</span>
                    <span>{conferences.filter((c) => c.status === "ongoing").length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Submission Statistics</CardTitle>
                <CardDescription>Latest submission metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm">Pending Review</span>
                    <span>{submissionService.getByStatus("pending").length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Under Review</span>
                    <span>{submissionService.getByStatus("under-review").length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Accepted</span>
                    <span>{submissionService.getByStatus("accepted").length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Rejected</span>
                    <span>{submissionService.getByStatus("rejected").length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
