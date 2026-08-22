'use client';

import { useEffect, useState, useRef } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link, useRouter } from '@/i18n/routing';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Image as ImageIcon,
  FileText,
  Calendar,
  User,
  Loader2,
  Upload,
  X,
  Bold,
  Italic,
  List,
  Link2,
  Code,
  AlignLeft,
  AlignCenter,
  Heading1,
  Heading2,
} from 'lucide-react';
import { getToken } from '@/lib/api/auth';

interface Project {
  id: string;
  title: string;
  description: string;
  content: string;
  image: string;
  author: string;
  createdAt: string;
  status: 'draft' | 'published';
  category: string;
}

export default function AdminProjectsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [currentProject, setCurrentProject] = useState<Partial<Project>>({
    title: '',
    description: '',
    content: '',
    image: '',
    category: '',
    status: 'draft',
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    loadProjects();
  }, [router]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      const mockProjects: Project[] = [
        {
          id: '1',
          title: 'Healthcare Platform Redesign',
          description: 'Complete overhaul of the patient portal interface',
          content: '<p>Detailed project content here...</p>',
          image: '/blog-placeholder-1.jpg',
          author: 'Admin',
          createdAt: new Date().toISOString(),
          status: 'published',
          category: 'Design',
        },
        {
          id: '2',
          title: 'Mobile App Development',
          description: 'Native iOS and Android applications',
          content: '<p>Mobile development project...</p>',
          image: '/blog-placeholder-2.jpg',
          author: 'Admin',
          createdAt: new Date().toISOString(),
          status: 'draft',
          category: 'Development',
        },
      ];
      setProjects(mockProjects);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    contentRef.current?.focus();
  };

  const insertImage = () => {
    const url = prompt('Enter image URL:');
    if (url) {
      execCommand('insertImage', url);
    }
  };

  const createLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      execCommand('createLink', url);
    }
  };

  const handleSave = async () => {
    if (!currentProject.title || !currentProject.description) {
      alert('Please fill in title and description');
      return;
    }

    const content = contentRef.current?.innerHTML || '';
    const projectData = {
      ...currentProject,
      content,
      image: imagePreview || currentProject.image,
    };

    // TODO: Replace with actual API call
    console.log('Saving project:', projectData);
    alert('Project saved successfully!');
    setShowEditor(false);
    loadProjects();
  };

  const filteredProjects = projects.filter(
    (project) =>
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const EditorToolbar = () => (
    <div className="flex flex-wrap gap-1 p-2 border-b border-gray-200 bg-gray-50">
      <button
        type="button"
        onClick={() => execCommand('bold')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Bold"
      >
        <Bold className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => execCommand('italic')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Italic"
      >
        <Italic className="h-4 w-4" />
      </button>
      <div className="w-px bg-gray-300 mx-1" />
      <button
        type="button"
        onClick={() => execCommand('formatBlock', '<h1>')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Heading 1"
      >
        <Heading1 className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => execCommand('formatBlock', '<h2>')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Heading 2"
      >
        <Heading2 className="h-4 w-4" />
      </button>
      <div className="w-px bg-gray-300 mx-1" />
      <button
        type="button"
        onClick={() => execCommand('justifyLeft')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Align Left"
      >
        <AlignLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => execCommand('justifyCenter')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Align Center"
      >
        <AlignCenter className="h-4 w-4" />
      </button>
      <div className="w-px bg-gray-300 mx-1" />
      <button
        type="button"
        onClick={() => execCommand('insertUnorderedList')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Bullet List"
      >
        <List className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={createLink}
        className="p-2 hover:bg-gray-200 rounded"
        title="Insert Link"
      >
        <Link2 className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={insertImage}
        className="p-2 hover:bg-gray-200 rounded"
        title="Insert Image"
      >
        <ImageIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => execCommand('formatBlock', '<pre>')}
        className="p-2 hover:bg-gray-200 rounded"
        title="Code Block"
      >
        <Code className="h-4 w-4" />
      </button>
    </div>
  );

  if (showEditor) {
    return (
      <DashboardLayout role="admin">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              {currentProject.id ? 'Edit Project' : 'New Project'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">Create and manage project content</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowEditor(false)}
              variant="outline"
              size="sm"
            >
              <X className="h-4 w-4 mr-1.5" />
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-teal-600 hover:bg-teal-700"
              size="sm"
            >
              Save Project
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={currentProject.title}
                    onChange={(e) =>
                      setCurrentProject({ ...currentProject, title: e.target.value })
                    }
                    placeholder="Enter project title"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={currentProject.description}
                    onChange={(e) =>
                      setCurrentProject({ ...currentProject, description: e.target.value })
                    }
                    placeholder="Brief project description"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <input
                    type="text"
                    value={currentProject.category}
                    onChange={(e) =>
                      setCurrentProject({ ...currentProject, category: e.target.value })
                    }
                    placeholder="e.g., Design, Development, Marketing"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Content Editor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border border-gray-300 rounded-lg overflow-hidden">
                  <EditorToolbar />
                  <div
                    ref={contentRef}
                    contentEditable
                    className="min-h-[400px] p-4 focus:outline-none prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: currentProject.content || '' }}
                    onInput={(e) => {
                      const content = e.currentTarget.innerHTML;
                      setCurrentProject({ ...currentProject, content });
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Use the toolbar above to format your content. You can add headings, lists,
                  links, and images.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Featured Image</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview('');
                        setSelectedImage(null);
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-600 mb-3">
                      Upload a featured image for your project
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                      size="sm"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Image
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Publishing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={currentProject.status}
                    onChange={(e) =>
                      setCurrentProject({
                        ...currentProject,
                        status: e.target.value as 'draft' | 'published',
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    {currentProject.status === 'published'
                      ? 'This project will be visible to all users'
                      : 'Save as draft to continue editing later'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your project portfolio</p>
        </div>
        <Button
          onClick={() => {
            setCurrentProject({
              title: '',
              description: '',
              content: '',
              image: '',
              category: '',
              status: 'draft',
            });
            setImagePreview('');
            setShowEditor(true);
          }}
          className="bg-teal-600 hover:bg-teal-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Project
        </Button>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm ? 'Try a different search term' : 'Get started by creating your first project'}
            </p>
            {!searchTerm && (
              <Button
                onClick={() => setShowEditor(true)}
                className="bg-teal-600 hover:bg-teal-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Project
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
                <Badge
                  className={`absolute top-3 right-3 ${
                    project.status === 'published'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-500 text-white'
                  }`}
                >
                  {project.status}
                </Badge>
              </div>
              <CardContent className="p-4">
                <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-1">
                  {project.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {project.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {project.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      setCurrentProject(project);
                      setImagePreview(project.image);
                      setShowEditor(true);
                    }}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Edit className="h-3 w-3 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this project?')) {
                        // TODO: Implement delete
                        alert('Delete functionality coming soon');
                      }
                    }}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
