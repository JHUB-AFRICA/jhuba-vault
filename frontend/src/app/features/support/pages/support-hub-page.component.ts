import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupportService } from '../../../core/api.service';
import { Role, SupportCategory, SupportProject, SupportRequest, SupportStatus, SupportUpdateKind, SupportUpdateVisibility } from '../../../core/models';
import { AuthStore } from '../../auth/data-access/auth.store';

interface SupportTopic {
  id: string;
  category: SupportCategory;
  icon: string;
  title: string;
  description: string;
  examples: string;
}

interface SupportQuestion {
  id: number;
  topicId: string;
  question: string;
  answer: string;
}

@Component({
  selector: 'jhub-support-hub-page',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './support-hub-page.component.html',
  styleUrl: './support-hub-page.component.css'
})
export class SupportHubPageComponent implements OnInit {
  protected readonly auth = inject(AuthStore);
  private readonly supportService = inject(SupportService);
  protected readonly isAdmin = computed(() => this.auth.isAdmin());

  protected readonly topics: SupportTopic[] = [
    { id: 'compute-ai', category: SupportCategory.COMPUTE_AI, icon: 'pi-bolt', title: 'Compute & AI', description: 'Plan the computing power and tools for your work.', examples: 'Workloads, frameworks, CPU or GPU needs, storage and duration' },
    { id: 'data-research', category: SupportCategory.DATA_RESEARCH, icon: 'pi-database', title: 'Data & Research', description: 'Get help planning research questions and data needs.', examples: 'Data formats, volume estimates, privacy and consent' },
    { id: 'mentorship', category: SupportCategory.MENTORSHIP, icon: 'pi-users', title: 'Mentorship & Expertise', description: 'Connect with technical or business expertise.', examples: 'Domain questions, review sessions and mentorship format' },
    { id: 'field-validation', category: SupportCategory.FIELD_VALIDATION, icon: 'pi-map-marker', title: 'Field Validation', description: 'Prepare to test an idea with people in the field.', examples: 'Target locations, participants, research goals and logistics' },
    { id: 'technical-development', category: SupportCategory.TECHNICAL_DEVELOPMENT, icon: 'pi-code', title: 'Technical Development', description: 'Work through a development blocker with a specialist.', examples: 'Tech stack, reproduction steps, code links and blockers' },
    { id: 'product-business', category: SupportCategory.PRODUCT_BUSINESS, icon: 'pi-chart-line', title: 'Product & Business', description: 'Shape your product direction and business case.', examples: 'Problem validation, value proposition and target outcomes' }
  ];

  protected readonly questions: SupportQuestion[] = [
    { id: 1, topicId: 'compute-ai', question: 'What computing resources can I request for AI or machine-learning work?', answer: 'Describe the workload, framework, model size, expected CPU or GPU requirements, storage needs and how long the resources will be needed.' },
    { id: 2, topicId: 'compute-ai', question: 'Which tools or platforms should I mention?', answer: 'Include tools such as Python, TensorFlow, PyTorch, Jupyter, cloud platforms or dataset services so the support team can assess compatibility.' },
    { id: 3, topicId: 'compute-ai', question: 'How should I estimate storage and compute duration?', answer: 'Provide your dataset size, training or inference frequency, estimated run time and whether resources are needed once or over multiple sessions.' },
    { id: 4, topicId: 'compute-ai', question: 'Can I request help choosing the right compute setup?', answer: 'Yes. Explain your goal and constraints, and the team can help recommend suitable CPU, GPU, memory or storage options.' },

    { id: 5, topicId: 'data-research', question: 'What research or data details should my request include?', answer: 'State the research question, intended methods, required data format, approximate volume, sources and expected analysis outcomes.' },
    { id: 6, topicId: 'data-research', question: 'How do I request access to a dataset?', answer: 'Identify the dataset, intended use, required fields, access owner or source, and any approval or authorization already in place.' },
    { id: 7, topicId: 'data-research', question: 'What privacy or consent information is required?', answer: 'Explain whether the data is personal or sensitive, how consent was obtained, and any anonymization or storage restrictions that apply.' },
    { id: 8, topicId: 'data-research', question: 'Can support help me clean or prepare data?', answer: 'Yes. Describe the source format, quality issues, desired structure and the size of the dataset so the team can scope assistance.' },

    { id: 9, topicId: 'mentorship', question: 'What kind of technical or business mentorship is available?', answer: 'You can request guidance on architecture, product strategy, research methods, entrepreneurship, validation or access to subject-matter expertise.' },
    { id: 10, topicId: 'mentorship', question: 'What should I prepare before a mentoring session?', answer: 'Share the problem, what you have already tried, your preferred outcome and any brief or documents the mentor should review beforehand.' },
    { id: 11, topicId: 'mentorship', question: 'Can I request a one-to-one or group session?', answer: 'Yes. Specify the preferred format, number of participants, desired session length and whether the meeting will be in person or virtual.' },
    { id: 12, topicId: 'mentorship', question: 'Can one mentorship request cover multiple topics?', answer: 'Choose the topic closest to your main need, then explain the related questions in the request details.' },

    { id: 13, topicId: 'field-validation', question: 'What should I include when planning field validation?', answer: 'Describe the location or community, target participants, research goal, testing method, timeline and expected sample size.' },
    { id: 14, topicId: 'field-validation', question: 'Can JHUB help with participant recruitment or logistics?', answer: 'Explain the number of participants, eligibility criteria, location, scheduling needs, transport or venue requirements and any partner organizations.' },
    { id: 15, topicId: 'field-validation', question: 'How do I state the validation outcome I want to measure?', answer: 'Identify the assumptions you are testing, the evidence you need, success criteria and how observations will be recorded.' },
    { id: 16, topicId: 'field-validation', question: 'What ethical or safety requirements should I mention?', answer: 'Include consent processes, participant safeguards, local approvals, risk controls and any sensitive information that will be collected.' },

    { id: 17, topicId: 'technical-development', question: 'How can I make a technical support request easier to review?', answer: 'Share the technology stack, what you expected, what happened instead, reproduction steps and a safe code or repository link.' },
    { id: 18, topicId: 'technical-development', question: 'What debugging information should I include?', answer: 'Include error messages, relevant logs, environment details, versions, screenshots and the smallest reproducible example.' },
    { id: 19, topicId: 'technical-development', question: 'Should I include passwords or private keys in a code link?', answer: 'No. Remove passwords, access tokens, private keys and personal data before sharing code or evidence.' },
    { id: 20, topicId: 'technical-development', question: 'Can you help with design, frontend or backend development?', answer: 'Yes. Describe the user journey or interface, backend component, integration, technology constraints and the specific blocker.' },

    { id: 21, topicId: 'product-business', question: 'What should I prepare for product or business support?', answer: 'Summarize the problem, target users, proposed solution, validation stage, competitors and the outcome you want help reaching.' },
    { id: 22, topicId: 'product-business', question: 'Can support help validate my value proposition?', answer: 'Yes. Explain the user problem, your proposed solution, evidence collected and the assumptions that still need testing.' },
    { id: 23, topicId: 'product-business', question: 'Can I request help with a business model or pitch?', answer: 'Yes. Include your customer segments, value proposition, revenue approach, cost considerations, traction and stage of development.' },
    { id: 24, topicId: 'product-business', question: 'What outcome should I target from the support?', answer: 'Specify whether you need customer insights, a validation plan, product direction, pricing guidance or a stronger pitch and next-step roadmap.' }
  ];

  protected readonly requests = signal<SupportRequest[]>([]);
  protected readonly projects = signal<SupportProject[]>([]);
  protected readonly projectsLoading = signal(true);
  protected readonly showProjectForm = signal(false);
  protected readonly savingProject = signal(false);
  protected readonly activeRequest = signal<SupportRequest | null>(null);
  protected readonly loading = signal(true);
  protected readonly retryableLoadError = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly search = signal('');
  protected readonly selectedTopic = signal<string | null>(null);
  protected readonly openQuestion = signal<number | null>(null);
  protected readonly adminSearch = signal('');
  protected readonly adminStatusFilter = signal('');
  protected readonly adminCategoryFilter = signal('');
  protected readonly statusDraft = signal<SupportStatus>(SupportStatus.UNDER_REVIEW);
  protected readonly declineReason = signal('');
  protected readonly deferReason = signal('');
  protected readonly deliverySummary = signal('');
  protected readonly actualOutcome = signal('');

  protected draft: {
    category: SupportCategory | '';
    projectId: string;
    title: string;
    description: string;
    context: string;
  } = {
    category: '',
    projectId: '',
    title: '',
    description: '',
    context: ''
  };
  protected newProjectName = '';
  protected replyText = '';
  protected internalOnly = false;

  protected readonly SupportCategory = SupportCategory;
  protected readonly SupportStatus = SupportStatus;
  protected readonly Role = Role;
  protected readonly categoryOptions = this.topics;
  protected readonly statusOptions = Object.values(SupportStatus);

  protected readonly visibleTopics = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) return this.topics;
    return this.topics.filter(topic => `${topic.title} ${topic.description} ${topic.examples}`.toLowerCase().includes(query));
  });

  protected readonly visibleQuestions = computed(() => {
    const query = this.search().trim().toLowerCase();
    const selectedTopic = this.selectedTopic();
    return this.questions.filter(question => {
      const matchesTopic = !selectedTopic || question.topicId === selectedTopic;
      const matchesQuery = !query || `${question.question} ${question.answer}`.toLowerCase().includes(query);
      return matchesTopic && matchesQuery;
    });
  });

  protected readonly visibleRequests = computed(() => {
    const query = this.adminSearch().trim().toLowerCase();
    const status = this.adminStatusFilter();
    const category = this.adminCategoryFilter();
    return this.requests().filter(request => {
      const matchesSearch = !query || `${request.reference} ${request.title} ${request.project.name} ${request.requester.fullName} ${request.requester.email}`.toLowerCase().includes(query);
      return matchesSearch && (!status || request.status === status) && (!category || request.category === category);
    });
  });

  protected readonly newCount = computed(() => this.requests().filter(request => request.status === SupportStatus.SUBMITTED).length);
  protected readonly waitingCount = computed(() => this.requests().filter(request => request.status === SupportStatus.NEEDS_INFORMATION).length);
  protected readonly activeCount = computed(() => this.requests().filter(request => [SupportStatus.IN_PROGRESS, SupportStatus.ASSIGNED].includes(request.status)).length);

  ngOnInit(): void {
    this.loadRequests();
    if (!this.isAdmin()) this.loadProjects();
  }

  protected loadProjects(): void {
    this.projectsLoading.set(true);
    this.supportService.listProjects().subscribe({
      next: projects => {
        this.projects.set(projects);
        if (!projects.some(project => project.id === this.draft.projectId)) this.draft.projectId = '';
        this.projectsLoading.set(false);
      },
      error: () => {
        this.error.set('Your active projects could not be loaded. Refresh the page or contact the Vault administrator.');
        this.retryableLoadError.set(true);
        this.projectsLoading.set(false);
      }
    });
  }

  protected toggleProjectForm(): void {
    this.showProjectForm.update(isOpen => !isOpen);
  }

  protected createProject(): void {
    const name = this.newProjectName.trim();
    if (name.length < 2 || name.length > 120) {
      this.error.set('Project name must be between 2 and 120 characters.');
      return;
    }
    this.savingProject.set(true);
    this.error.set('');
    this.notice.set('');
    this.supportService.createProject(name).subscribe({
      next: project => {
        this.projects.update(projects => [...projects, project].sort((left, right) => left.name.localeCompare(right.name)));
        this.draft.projectId = project.id;
        this.newProjectName = '';
        this.showProjectForm.set(false);
        this.notice.set(`Project “${project.name}” was added and selected.`);
        this.savingProject.set(false);
      },
      error: response => {
        this.error.set(response?.error?.message ?? 'The project could not be added. Please try again.');
        this.savingProject.set(false);
      }
    });
  }

  protected loadRequests(): void {
    this.loading.set(true);
    this.error.set('');
    this.retryableLoadError.set(false);
    const request$ = this.isAdmin() ? this.supportService.listAdmin() : this.supportService.listMine();
    request$.subscribe({
      next: requests => {
        this.requests.set(requests);
        const active = this.activeRequest();
        if (active) this.activeRequest.set(requests.find(request => request.id === active.id) ?? null);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Support requests could not be loaded. Check that the server is running and try again.');
        this.retryableLoadError.set(true);
        this.loading.set(false);
      }
    });
  }

  protected retryLoad(): void {
    this.loadRequests();
    if (!this.isAdmin()) this.loadProjects();
  }

  protected submitRequest(event: Event): void {
    event.preventDefault();
    if (this.busy()) return;
    if (!this.draft.projectId) {
      this.error.set('Select or add an active project before submitting your request.');
      return;
    }
    if (this.draft.title.trim().length < 4) {
      this.error.set('Request title must be at least 4 characters.');
      return;
    }
    if (this.draft.description.trim().length < 10) {
      this.error.set('Describe the problem in at least 10 characters.');
      return;
    }
    if (!this.draft.category) {
      this.error.set('Please select a request type.');
      return;
    }
    if (!this.draft.projectId) {
      this.error.set('Please select or add a project or innovation.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    this.supportService.create({
      category: this.draft.category,
      projectId: this.draft.projectId,
      title: this.draft.title.trim(),
      description: this.draft.description.trim(),
      details: this.draft.context.trim() ? { categoryContext: this.draft.context.trim() } : {}
    }).subscribe({
      next: request => {
        this.draft = { category: '', projectId: '', title: '', description: '', context: '' };
        this.requests.update(requests => [request, ...requests]);
        this.activeRequest.set(request);
        this.notice.set(`Request ${request.reference} was sent to the JHUB support team.`);
        this.busy.set(false);
      },
      error: response => {
        this.error.set(response?.error?.message ?? 'Your request could not be sent. Please try again.');
        this.busy.set(false);
      }
    });
  }

  protected selectRequest(request: SupportRequest): void {
    this.activeRequest.set(request);
    this.statusDraft.set(request.status);
    this.declineReason.set(request.declineReason ?? '');
    this.deferReason.set(request.deferReason ?? '');
    this.deliverySummary.set(request.deliverySummary ?? '');
    this.actualOutcome.set(request.actualOutcome ?? '');
    this.replyText = '';
    this.notice.set('');
  }

  protected sendReply(): void {
    const request = this.activeRequest();
    const message = this.replyText.trim();
    if (!request || !message) return;
    this.busy.set(true);
    this.error.set('');
    this.supportService.reply(request.id, message, this.isAdmin() && this.internalOnly).subscribe({
      next: updated => {
        this.replaceRequest(updated);
        this.replyText = '';
        this.internalOnly = false;
        this.notice.set(this.isAdmin() ? (updated.updates.at(-1)?.visibility === SupportUpdateVisibility.INTERNAL ? 'Internal note saved.' : 'Reply sent to the innovator.') : 'Your reply was sent to the support team.');
        this.busy.set(false);
      },
      error: response => {
        this.error.set(response?.error?.message ?? 'The reply could not be sent. Please try again.');
        this.busy.set(false);
      }
    });
  }

  protected saveStatus(): void {
    const request = this.activeRequest();
    if (!request) return;
    const status = this.statusDraft();
    const declineReason = this.declineReason().trim();
    const deferReason = this.deferReason().trim();
    const deliverySummary = this.deliverySummary().trim();
    const actualOutcome = this.actualOutcome().trim();
    if (status === SupportStatus.DECLINED && !declineReason) {
      this.error.set('Add a reason before declining this request.');
      return;
    }
    if (status === SupportStatus.DEFERRED && !deferReason) { this.error.set('Add a reason before deferring this request.'); return; }
    if (status === SupportStatus.COMPLETED && (!deliverySummary || !actualOutcome)) { this.error.set('Add the delivery summary and actual outcome before completing this request.'); return; }
    this.busy.set(true);
    this.error.set('');
    this.supportService.updateStatus(request.id, {
      status,
      ...(status === SupportStatus.DECLINED ? { declineReason } : {}),
      ...(status === SupportStatus.DEFERRED ? { deferReason } : {}),
      ...(status === SupportStatus.COMPLETED ? { deliverySummary, actualOutcome } : {})
    }).subscribe({
      next: updated => {
        this.replaceRequest(updated);
        this.notice.set('Request status updated.');
        this.busy.set(false);
      },
      error: response => {
        this.error.set(response?.error?.message ?? 'The status could not be updated. Check the allowed request steps and try again.');
        this.busy.set(false);
      }
    });
  }

  protected setSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    this.openQuestion.set(null);
  }

  protected selectTopic(topicId: string): void {
    this.selectedTopic.set(topicId);
    const firstQuestion = this.questions.find(question => question.topicId === topicId);
    this.openQuestion.set(firstQuestion?.id ?? null);
    setTimeout(() => {
      if (typeof document !== 'undefined') {
        document.getElementById('questions-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
  protected clearTopic(): void { this.selectedTopic.set(null); this.openQuestion.set(null); }
  protected toggleQuestion(id: number): void { this.openQuestion.update(current => current === id ? null : id); }
  protected clearNotice(): void { this.notice.set(''); }

  protected categoryLabel(category: SupportCategory): string {
    return this.topics.find(topic => topic.category === category)?.title ?? 'Other support';
  }

  protected statusLabel(status: SupportStatus): string {
    const labels: Record<SupportStatus, string> = {
      [SupportStatus.SUBMITTED]: 'Submitted', [SupportStatus.UNDER_REVIEW]: 'Under review', [SupportStatus.NEEDS_INFORMATION]: 'Needs information',
      [SupportStatus.APPROVED]: 'Approved', [SupportStatus.DECLINED]: 'Declined', [SupportStatus.DEFERRED]: 'Deferred', [SupportStatus.ASSIGNED]: 'Assigned',
      [SupportStatus.IN_PROGRESS]: 'In progress', [SupportStatus.COMPLETED]: 'Completed', [SupportStatus.CLOSED]: 'Closed'
    };
    return labels[status];
  }

  protected categoryPrompt(): string {
    if (!this.draft.category) return 'Select a request type to see the details you should include.';
    const prompts: Record<SupportCategory, string> = {
      [SupportCategory.COMPUTE_AI]: 'Describe your workload, framework, CPU or GPU needs, storage and expected duration.',
      [SupportCategory.DATA_RESEARCH]: 'Describe the research question, data format and volume, and any privacy or consent needs.',
      [SupportCategory.MENTORSHIP]: 'Describe the domain, questions and kind of mentoring session that would help.',
      [SupportCategory.FIELD_VALIDATION]: 'Describe the target location, research goal, participant count and logistics.',
      [SupportCategory.TECHNICAL_DEVELOPMENT]: 'Describe your tech stack, blocker, steps to reproduce it and a safe code link if available.',
      [SupportCategory.PRODUCT_BUSINESS]: 'Describe the problem, value proposition, validation stage and outcome you want.'
    };
    return prompts[this.draft.category];
  }

  protected statusChoices(request: SupportRequest): SupportStatus[] {
    const transitions: Record<SupportStatus, SupportStatus[]> = {
      [SupportStatus.SUBMITTED]: [SupportStatus.UNDER_REVIEW, SupportStatus.NEEDS_INFORMATION, SupportStatus.APPROVED, SupportStatus.DECLINED, SupportStatus.DEFERRED],
      [SupportStatus.UNDER_REVIEW]: [SupportStatus.NEEDS_INFORMATION, SupportStatus.APPROVED, SupportStatus.DECLINED, SupportStatus.DEFERRED],
      [SupportStatus.NEEDS_INFORMATION]: [SupportStatus.UNDER_REVIEW, SupportStatus.APPROVED, SupportStatus.DECLINED, SupportStatus.DEFERRED],
      [SupportStatus.APPROVED]: [SupportStatus.ASSIGNED, SupportStatus.IN_PROGRESS, SupportStatus.COMPLETED],
      [SupportStatus.DEFERRED]: [SupportStatus.UNDER_REVIEW],
      [SupportStatus.ASSIGNED]: [SupportStatus.IN_PROGRESS, SupportStatus.COMPLETED],
      [SupportStatus.IN_PROGRESS]: [SupportStatus.NEEDS_INFORMATION, SupportStatus.COMPLETED],
      [SupportStatus.COMPLETED]: [SupportStatus.CLOSED],
      [SupportStatus.DECLINED]: [SupportStatus.CLOSED],
      [SupportStatus.CLOSED]: []
    };
    return [request.status, ...transitions[request.status]];
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
  }

  protected updateKindLabel(kind: SupportUpdateKind): string {
    const labels: Record<SupportUpdateKind, string> = {
      [SupportUpdateKind.COMMENT]: 'Message',
      [SupportUpdateKind.CLARIFICATION_REQUEST]: 'More information requested',
      [SupportUpdateKind.CLARIFICATION_RESPONSE]: 'Information provided',
      [SupportUpdateKind.STATUS_CHANGE]: 'Status update'
    };
    return labels[kind];
  }

  private replaceRequest(updated: SupportRequest): void {
    this.requests.update(requests => requests.map(request => request.id === updated.id ? updated : request));
    this.activeRequest.set(updated);
  }

  protected refreshQueue(): void {
    this.adminStatusFilter.set('');
    this.adminCategoryFilter.set('');
    this.loadRequests();
  }

  protected scrollToNewRequest(): void {
    if (typeof document !== 'undefined') {
      document.getElementById('new-request')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
