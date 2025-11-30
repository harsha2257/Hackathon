import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card.jsx";
import { Button } from "./ui/button.jsx";
import { Input } from "./ui/input.jsx";
import { Textarea } from "./ui/textarea.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select.jsx";
import { Checkbox } from "./ui/checkbox.jsx";
import { Label } from "./ui/label.jsx";
import { Badge } from "./ui/badge.jsx";
import { Progress } from "./ui/progress.jsx";
import { Upload, FileText, Calendar, CheckCircle, Plus, X } from "lucide-react";
import { useState, useEffect } from "react";
import { conferenceService, submissionService, fileService, userService } from "../lib/localStorage.js";
import { toast } from "sonner";

export function PaperSubmission() {
  const [currentStep, setCurrentStep] = useState(1);
  const [conferences, setConferences] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    authors: [{ name: "", email: "", affiliation: "", isCorresponding: true }],
    conferenceId: "",
    track: "",
    keywords: [],
  });

  useEffect(() => {
    const allConferences = conferenceService.getAll();
    const upcoming = allConferences.filter((c) => c.status === "upcoming");
    setConferences(upcoming);
  }, []);

  const addAuthor = () => {
    setFormData((f) => ({
      ...f,
      authors: [...f.authors, { name: "", email: "", affiliation: "", isCorresponding: false }],
    }));
  };

  const removeAuthor = (index) => {
    setFormData((f) => {
      if (f.authors.length <= 1) return f;
      return { ...f, authors: f.authors.filter((_, i) => i !== index) };
    });
  };

  const updateAuthor = (index, field, value) => {
    setFormData((f) => {
      const updated = f.authors.map((a, i) => {
        if (i === index) return { ...a, [field]: value };
        if (field === "isCorresponding" && value === true) return { ...a, isCorresponding: false };
        return a;
      });
      return { ...f, authors: updated };
    });
  };

  const addKeyword = (keyword) => {
    const k = keyword.trim();
    if (!k) return;
    setFormData((f) =>
      f.keywords.includes(k) ? f : { ...f, keywords: [...f.keywords, k] }
    );
  };

  const removeKeyword = (keyword) => {
    setFormData((f) => ({ ...f, keywords: f.keywords.filter((k) => k !== keyword) }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      toast.error("Please upload a PDF or DOC/DOCX file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    setSelectedFile(file);
    toast.success("File selected successfully");
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error("Please enter a paper title");
      setCurrentStep(1);
      return;
    }
    if (!formData.abstract.trim()) {
      toast.error("Please enter an abstract");
      setCurrentStep(1);
      return;
    }
    if (formData.authors.some((a) => !a.name || !a.email || !a.affiliation)) {
      toast.error("Please complete all author information");
      setCurrentStep(2);
      return;
    }
    if (!formData.conferenceId) {
      toast.error("Please select a conference");
      setCurrentStep(3);
      return;
    }
    if (!formData.track) {
      toast.error("Please select a track");
      setCurrentStep(3);
      return;
    }
    if (formData.keywords.length === 0) {
      toast.error("Please add at least one keyword");
      setCurrentStep(4);
      return;
    }
    if (!selectedFile) {
      toast.error("Please upload your paper file");
      setCurrentStep(4);
      return;
    }
    if (!termsAccepted) {
      toast.error("Please accept the terms and conditions");
      return;
    }

    try {
      const fileData = await fileService.convertToBase64(selectedFile);
      const selectedConference = conferences.find((c) => c.id === formData.conferenceId);

      submissionService.create({
        conferenceId: formData.conferenceId,
        conferenceName: selectedConference ? selectedConference.title : "",
        title: formData.title,
        abstract: formData.abstract,
        authors: formData.authors,
        track: formData.track,
        keywords: formData.keywords,
        fileData,
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        status: "pending",
        submitterEmail: userService.getCurrentUser(),
      });

      toast.success("Paper submitted successfully!");

      setFormData({
        title: "",
        abstract: "",
        authors: [{ name: "", email: "", affiliation: "", isCorresponding: true }],
        conferenceId: "",
        track: "",
        keywords: [],
      });
      setSelectedFile(null);
      setTermsAccepted(false);
      setCurrentStep(1);
    } catch (err) {
      console.error("Submission error:", err);
      toast.error("Failed to submit paper. Please try again.");
    }
  };

  const selectedConference = conferences.find((c) => c.id === formData.conferenceId);

  const steps = [
    { number: 1, title: "Basic Information", description: "Paper title and abstract" },
    { number: 2, title: "Authors", description: "Author details and affiliations" },
    { number: 3, title: "Conference & Track", description: "Select conference and track" },
    { number: 4, title: "Keywords & Upload", description: "Keywords and file upload" },
    { number: 5, title: "Review & Submit", description: "Final review and submission" },
  ];

  const progress = (currentStep / steps.length) * 100;

  return (
    <div className="space-y-6">
      <div>
        <h2>Submit Paper</h2>
        <p className="text-muted-foreground">Submit your research paper to an academic conference</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Step {currentStep} of {steps.length}</span>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} />
            <div className="flex items-center justify-between text-xs">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className={`text-center ${step.number <= currentStep ? "text-primary" : "text-muted-foreground"}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1 ${
                      step.number < currentStep
                        ? "bg-primary text-primary-foreground"
                        : step.number === currentStep
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {step.number < currentStep ? <CheckCircle className="h-4 w-4" /> : step.number}
                  </div>
                  <div className="hidden md:block">{step.title}</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep - 1].title}</CardTitle>
          <CardDescription>{steps[currentStep - 1].description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Paper Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter your paper title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="abstract">Abstract *</Label>
                <Textarea
                  id="abstract"
                  placeholder="Enter your paper abstract (max 300 words)"
                  rows={8}
                  value={formData.abstract}
                  onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                />
                <div className="text-xs text-muted-foreground text-right">
                  {formData.abstract.split(" ").filter((w) => w.length > 0).length} / 300 words
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Authors *</Label>
                <Button variant="outline" size="sm" onClick={addAuthor}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Author
                </Button>
              </div>
              {formData.authors.map((author, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm">Author {index + 1}</h4>
                    {formData.authors.length > 1 && (
                      <Button variant="ghost" size="sm" onClick={() => removeAuthor(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <Input
                      placeholder="Full Name *"
                      value={author.name}
                      onChange={(e) => updateAuthor(index, "name", e.target.value)}
                    />
                    <Input
                      placeholder="Email *"
                      type="email"
                      value={author.email}
                      onChange={(e) => updateAuthor(index, "email", e.target.value)}
                    />
                    <Input
                      placeholder="Affiliation *"
                      value={author.affiliation}
                      onChange={(e) => updateAuthor(index, "affiliation", e.target.value)}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`corresponding-${index}`}
                      checked={!!author.isCorresponding}
                      onCheckedChange={(checked) => updateAuthor(index, "isCorresponding", Boolean(checked))}
                    />
                    <Label htmlFor={`corresponding-${index}`} className="text-sm">
                      Corresponding author
                    </Label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Conference *</Label>
                {conferences.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No upcoming conferences available</p>
                ) : (
                  <Select
                    value={formData.conferenceId}
                    onValueChange={(value) => setFormData({ ...formData, conferenceId: value, track: "" })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a conference" />
                    </SelectTrigger>
                    <SelectContent>
                      {conferences.map((conference) => (
                        <SelectItem key={conference.id} value={conference.id}>
                          <div>
                            <div>{conference.title}</div>
                            <div className="text-xs text-muted-foreground">
                              Deadline: {new Date(conference.submissionDeadline).toLocaleDateString()}
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {selectedConference && (
                <div className="space-y-2">
                  <Label>Track *</Label>
                  <Select
                    value={formData.track}
                    onValueChange={(value) => setFormData({ ...formData, track: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a track" />
                    </SelectTrigger>
                    <SelectContent>
                      {(selectedConference.tracks || []).map((track) => (
                        <SelectItem key={track} value={track}>
                          {track}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedConference && (
                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Submission deadline: {new Date(selectedConference.submissionDeadline).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedConference.description}</p>
                </div>
              )}
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Keywords *</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.keywords.map((keyword) => (
                    <Badge key={keyword} variant="secondary" className="flex items-center space-x-1">
                      <span>{keyword}</span>
                      <button type="button" onClick={() => removeKeyword(keyword)}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <Input
                  placeholder="Enter keyword and press Enter"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addKeyword(e.target.value);
                      e.target.value = "";
                    }
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Add keywords related to your research (press Enter to add)
                </p>
              </div>

              <div className="space-y-2">
                <Label>Upload Paper *</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground mb-2">
                    {selectedFile ? selectedFile.name : "Drag and drop your paper file here, or click to browse"}
                  </p>
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <Button variant="outline" onClick={() => document.getElementById("file-upload")?.click()} type="button">
                    Choose File
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Supported formats: PDF, DOC, DOCX (max 10MB)
                  </p>
                  {selectedFile && (
                    <div className="mt-4 flex items-center justify-center space-x-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm">{selectedFile.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h4>Review Your Submission</h4>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label>Title</Label>
                    <p className="text-sm text-muted-foreground">{formData.title || "Not provided"}</p>
                  </div>
                  <div>
                    <Label>Conference</Label>
                    <p className="text-sm text-muted-foreground">{(selectedConference && selectedConference.title) || "Not selected"}</p>
                  </div>
                  <div>
                    <Label>Track</Label>
                    <p className="text-sm text-muted-foreground">{formData.track || "Not selected"}</p>
                  </div>
                  <div>
                    <Label>File</Label>
                    <p className="text-sm text-muted-foreground">{(selectedFile && selectedFile.name) || "Not uploaded"}</p>
                  </div>
                </div>

                <div>
                  <Label>Authors</Label>
                  <div className="space-y-1">
                    {formData.authors.map((author, index) => (
                      <p key={index} className="text-sm text-muted-foreground">
                        {author.name} ({author.email}) - {author.affiliation}
                        {author.isCorresponding && " (Corresponding)"}
                      </p>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Keywords</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {formData.keywords.map((keyword) => (
                      <Badge key={keyword} variant="secondary">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Abstract</Label>
                  <p className="text-sm text-muted-foreground">{formData.abstract || "Not provided"}</p>
                </div>
              </div>

              <div className="flex items-start space-x-2 p-4 bg-muted rounded-lg">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={(checked) => setTermsAccepted(Boolean(checked))}
                />
                <Label htmlFor="terms" className="text-sm">
                  I confirm that this is original work and I agree to the conference terms and conditions
                </Label>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6 border-t">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
            >
              Previous
            </Button>

            {currentStep < 5 ? (
              <Button onClick={() => setCurrentStep(Math.min(5, currentStep + 1))}>Next</Button>
            ) : (
              <Button onClick={handleSubmit} disabled={!termsAccepted}>
                Submit Paper
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
