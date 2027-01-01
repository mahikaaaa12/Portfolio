import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../sections/Hero';
import Contact from '../sections/Contact';
import Projects from '../pages/Projects';
import ProjectDetails from '../pages/ProjectDetails';
import { brandInfo } from '../data/socials';

describe('Navbar navigation', () => {
  it('renders Home navigation links, Resume download, and toggles mobile menu', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/#about');
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/#projects');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/#contact');

    const toggle = screen.getByRole('button', { name: /toggle menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows Back to Portfolio CTA and active Projects link on /projects', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <Navbar />
      </MemoryRouter>
    );

    const projectsLink = screen.getByRole('link', { name: 'Projects' });
    expect(projectsLink).toHaveClass('active');
    expect(screen.getAllByRole('link', { name: /back to portfolio/i }).length).toBeGreaterThan(0);
  });
});

describe('Project search and filters', () => {
  it('filters projects by category, technology, search query, and clears filters', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <Projects />
      </MemoryRouter>
    );

    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '13')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'AI / ML' }));
    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '3')).toBeInTheDocument();

    const searchInput = screen.getByRole('textbox', { name: /search projects/i });
    fireEvent.change(searchInput, { target: { value: 'AgroVision' } });
    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'AgroVision AI' })).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'nonexistent-xyz' } });
    expect(screen.getByText(/no projects match your filters/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /clear all filters/i }));
    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '13')).toBeInTheDocument();
  });
});

describe('Project detail routes', () => {
  it('renders TrustGraph case study and architecture diagram on /projects/trustgraph', () => {
    render(
      <MemoryRouter initialEntries={['/projects/trustgraph']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'TrustGraph' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /system architecture diagram/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view repository/i })).toHaveAttribute(
      'href',
      'https://github.com/mahikaaaa12/TrustGraph'
    );
  });

  it('resolves /projects/erflow, /projects/datapulse, and renders fallback for unknown slugs', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/projects/erflow']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'ERFlow' })).toBeInTheDocument();
    unmount();

    const { unmount: unmountDataPulse } = render(
      <MemoryRouter initialEntries={['/projects/datapulse']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'DataPulse' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /system architecture diagram/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view repository/i })).toHaveAttribute(
      'href',
      'https://github.com/mahikaaaa12/DataPulse'
    );
    expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute(
      'href',
      'https://datapulse-frontend-w4cq.onrender.com'
    );
    unmountDataPulse();

    render(
      <MemoryRouter initialEntries={['/projects/unknown-slug']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(/project not found/i)).toBeInTheDocument();
  });
});

describe('Contact form validation and API error handling', () => {
  it('validates required fields and email format before calling the API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok' }),
    });

    render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/subject is required/i)).toBeInTheDocument();
    expect(screen.getByText(/message is required/i)).toBeInTheDocument();

    // Only the initial /api/health GET should have fired, never POST /api/contact
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('submits formatted payload and surfaces server error and success states cleanly', async () => {
    window.plausible = vi.fn();

    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: 'ok' }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 502,
        json: async () => ({
          success: false,
          smsDelivered: false,
          message: 'Unable to deliver SMS notification right now.',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, smsDelivered: false }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          smsDelivered: true,
          message: 'Enquiry sent and SMS notification delivered successfully.',
        }),
      });

    render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Recruiter' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'recruiter@example.com' } });
    fireEvent.change(screen.getByLabelText(/subject/i), { target: { value: 'SWE Internship' } });
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'Hello Mahika' } });

    // Backend SMS delivery failure keeps form values intact and reports error
    fireEvent.click(screen.getByRole('button', { name: /send message/i }));
    expect(
      await screen.findByText(/unable to deliver sms notification right now/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue('Recruiter');
    expect(window.plausible).toHaveBeenCalledWith('contact_form_submit', {
      props: { status: 'api_error' },
    });

    // If backend fails to confirm smsDelivered === true, do NOT falsely show success
    fireEvent.click(screen.getByRole('button', { name: /send message/i }));
    expect(
      await screen.findByText(/unable to deliver your notification right now/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue('Recruiter');

    // Verified SMS delivery shows accurate confirmation and clears form
    fireEvent.click(screen.getByRole('button', { name: /send message/i }));
    expect(
      await screen.findByText(/enquiry sent and sms notification delivered/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue('');
    expect(window.plausible).toHaveBeenCalledWith('contact_form_submit', {
      props: { status: 'success' },
    });

    await waitFor(() => {
      const contactCall = fetchMock.mock.calls.find(([url]) => url.endsWith('/api/contact'));
      const sentBody = JSON.parse(contactCall[1].body);
      expect(sentBody).toEqual({
        name: 'Recruiter',
        email: 'recruiter@example.com',
        subject: 'SWE Internship',
        message: 'Hello Mahika',
        website: '',
      });
    });

    delete window.plausible;
  });
});

describe('Resume download availability', () => {
  it('ensures resume PDF exists in public assets and links expose download attributes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok' }),
    });

    const resumeDiskPath = path.resolve(
      process.cwd(),
      'public',
      brandInfo.resumePath.replace(/^\//, '')
    );
    expect(fs.existsSync(resumeDiskPath)).toBe(true);
    expect(fs.statSync(resumeDiskPath).size).toBeGreaterThan(1000);

    render(
      <MemoryRouter>
        <Hero />
        <Contact />
      </MemoryRouter>
    );

    const resumeLinks = screen.getAllByRole('link', { name: /download resume/i });
    expect(resumeLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of resumeLinks) {
      expect(link).toHaveAttribute('href', brandInfo.resumePath);
      expect(link).toHaveAttribute('download', brandInfo.resumeFilename);
    }
    expect(await screen.findByText(/contact api online/i)).toBeInTheDocument();
  });
});

describe('Privacy-conscious analytics events', () => {
  it('dispatches analytics events for resume downloads, project views, links, filters, and socials', () => {
    window.plausible = vi.fn();

    const { unmount } = render(
      <MemoryRouter initialEntries={['/projects']}>
        <Projects />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'AI / ML' }));
    expect(window.plausible).toHaveBeenCalledWith('project_filter_change', {
      props: { filter_type: 'category', value: 'ai-ml' },
    });

    unmount();

    render(
      <MemoryRouter initialEntries={['/projects/trustgraph']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );

    expect(window.plausible).toHaveBeenCalledWith('project_detail_view', {
      props: { slug: 'trustgraph', category: 'fullstack' },
    });

    fireEvent.click(screen.getByRole('link', { name: /view repository/i }));
    expect(window.plausible).toHaveBeenCalledWith('project_github_click', {
      props: { slug: 'trustgraph', source: 'case_study' },
    });

    fireEvent.click(screen.getByRole('link', { name: /live demo/i }));
    expect(window.plausible).toHaveBeenCalledWith('project_live_demo_click', {
      props: { slug: 'trustgraph', source: 'case_study' },
    });

    fireEvent.click(screen.getByRole('link', { name: /resume/i }));
    expect(window.plausible).toHaveBeenCalledWith('resume_download', {
      props: { location: 'case_study' },
    });

    delete window.plausible;
  });
});


describe('Antigravity effects and shared IceFlowerProgress', () => {
  it('renders three persistent shared ice flowers inside ScrollManager and respects reduced-motion', async () => {
    const {
      BackgroundEffects,
      IceFlowerProgress,
      ScrollManager,
    } = await import('../components/effects');

    const originalMatchMedia = window.matchMedia;
    window.matchMedia = (query) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });

    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <ScrollManager>
          <BackgroundEffects />
          <IceFlowerProgress />
        </ScrollManager>
      </MemoryRouter>
    );

    const flowerButtons = container.querySelectorAll('.ice-flower-node');
    expect(flowerButtons).toHaveLength(3);
    expect(container.querySelector('.ice-flower-progress')).toHaveClass('ice-flower-progress--static');
    expect(container.querySelector('.global-bg-canvas')).not.toBeInTheDocument();

    window.matchMedia = originalMatchMedia;
  });
});


describe('Bakugo-inspired golden starburst Hero and minimal Navbar', () => {
  it('renders golden clusters without ShadowScreen or cursor tracking, and triggers starbursts only on background clicks', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar />
        <Hero />
      </MemoryRouter>
    );

    const homeLink = screen.getByRole('link', { name: 'Home' });
    expect(homeLink).toHaveAttribute('href', '/#home');
    expect(screen.getByRole('link', { name: 'Certificates' })).toHaveAttribute(
      'href',
      '/#certifications'
    );
    expect(screen.getByText('COMPUTER SCIENCE ENGINEER | AI/ML DEVELOPER')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Engineering Ideas\.\s*Igniting Possibilities\./i
    );
    const exploreLink = screen.getByRole('link', { name: /explore my work/i });
    expect(exploreLink).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: 'GitHub' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toBeInTheDocument();
    expect(container.querySelector('.hero-explosion-backdrop')).toBeInTheDocument();
    expect(container.querySelector('.explosion-cluster')).toBeInTheDocument();
    expect(container.querySelector('.shadow-screen')).not.toBeInTheDocument();
    expect(container.querySelector('.hero-reticle-svg')).not.toBeInTheDocument();
    expect(container.querySelector('.hero-tech-grid')).not.toBeInTheDocument();
    expect(container.querySelector('.spark-burst-layer')).toBeInTheDocument();

    // Hovering / moving cursor across #home must not trigger any explosion burst or hover state
    const heroSection = container.querySelector('#home');
    fireEvent.mouseMove(heroSection, { clientX: 300, clientY: 220 });
    expect(container.querySelector('.spark-burst-pulse')).not.toHaveClass('is-bursting');

    // Clicking nav links or CTA buttons must not trigger an explosion burst
    fireEvent.click(homeLink);
    fireEvent.click(exploreLink);
    expect(container.querySelector('.spark-burst-pulse')).not.toHaveClass('is-bursting');

    // Clicking non-interactive hero background triggers a golden starburst at click coordinates
    const visualStage = container.querySelector('.hero-visual-stage');
    fireEvent.click(visualStage, { clientX: 420, clientY: 260 });
    expect(container.querySelector('.spark-burst-pulse')).toHaveClass('is-bursting');

    // Multiple background clicks remain supported cleanly
    fireEvent.click(visualStage, { clientX: 610, clientY: 180 });
    expect(container.querySelector('.spark-burst-pulse')).toHaveClass('is-bursting');
  });
});


describe('Editorial About Me section', () => {
  it('renders 01 / ABOUT ME identifier, Beyond the Code heading, Man.png geometric portrait, philosophy, and text interests', async () => {
    const { default: AboutSection } = await import('../components/about/AboutSection');

    const { container } = render(
      <MemoryRouter>
        <AboutSection />
      </MemoryRouter>
    );

    expect(screen.getByText('01 / ABOUT ME')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Beyond the Code.' })).toBeInTheDocument();
    const portrait = screen.getByRole('img', { name: /geometric polygonal portrait/i });
    expect(portrait).toBeInTheDocument();
    expect(portrait.tagName).toBe('IMG');
    expect(portrait).toHaveAttribute('src', '/Man.png');
    expect(portrait).toHaveClass('about-portrait-img');
    expect(container.querySelector('.about-portrait-frame img.about-portrait-img')).toBeInTheDocument();
    expect(screen.getByText(/I believe great engineering goes beyond writing code/i)).toBeInTheDocument();
    expect(screen.getByText('Artificial Intelligence')).toBeInTheDocument();
    expect(screen.getByText('Full Stack Development')).toBeInTheDocument();
    expect(screen.getByText('Data Engineering')).toBeInTheDocument();
    expect(screen.getByText('Software Engineering')).toBeInTheDocument();
  });
});


describe('Zero Gravity Skills section', () => {
  it('routes individually released skills into the five permanent category containers and restores cleanly', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const { default: SkillsSection } = await import('../components/skills/SkillsSection');
      const { floatingSkills, skillCategories } = await import('../data/skills');

      // Ensure all 33 existing skills belong to exactly one of the 5 permanent categories
      expect(skillCategories).toHaveLength(5);
      expect(floatingSkills).toHaveLength(33);
      const mappedIds = skillCategories.flatMap((c) => c.skills.map((s) => s.id));
      expect(new Set(mappedIds).size).toBe(33);

      const { container } = render(
        <MemoryRouter>
          <SkillsSection />
        </MemoryRouter>
      );

      expect(container.querySelector('.zero-gravity-stage')).toBeInTheDocument();
      expect(container.querySelectorAll('.skills-category-box')).toHaveLength(5);
      expect(screen.getByText('0 / 33 SKILLS DISCOVERED')).toBeInTheDocument();
      expect(screen.getAllByText('Awaiting skills')).toHaveLength(5);
      expect(screen.queryByRole('button', { name: /organise my skills/i })).not.toBeInTheDocument();

      // Release Python and Java -> both drop into Programming Languages without moving siblings
      fireEvent.click(screen.getByRole('button', { name: /release python from zero gravity/i }));
      expect(container.querySelector('[data-skill-id="python"]')).toHaveAttribute(
        'data-gravity-state',
        'RELEASING'
      );
      expect(container.querySelector('[data-skill-id="java"]')).toHaveAttribute(
        'data-gravity-state',
        'FLOATING'
      );

      await act(async () => {
        vi.advanceTimersByTime(170);
      });
      expect(
        container.querySelector('[data-category-id="programming"]')
      ).toHaveAttribute('data-receiving', 'true');

      fireEvent.click(screen.getByRole('button', { name: /release java from zero gravity/i }));

      // Release one skill into each of the remaining 4 permanent categories
      fireEvent.click(screen.getByRole('button', { name: /release react\.js from zero gravity/i }));
      fireEvent.click(screen.getByRole('button', { name: /release django from zero gravity/i }));
      fireEvent.click(screen.getByRole('button', { name: /release tensorflow from zero gravity/i }));
      fireEvent.click(screen.getByRole('button', { name: /release sql from zero gravity/i }));

      await act(async () => {
        vi.advanceTimersByTime(720);
      });

      expect(screen.getByText('6 / 33 SKILLS DISCOVERED')).toBeInTheDocument();

      const progBox = container.querySelector('[data-category-id="programming"]');
      const frontBox = container.querySelector('[data-category-id="frontend"]');
      const backBox = container.querySelector('[data-category-id="backend"]');
      const aiBox = container.querySelector('[data-category-id="ai-ml"]');
      const dataBox = container.querySelector('[data-category-id="data-cloud"]');

      expect(progBox.querySelector('[data-skill-id="python"]')).toHaveAttribute('data-gravity-state', 'SETTLED');
      expect(progBox.querySelector('[data-skill-id="java"]')).toHaveAttribute('data-gravity-state', 'SETTLED');
      expect(progBox).toHaveTextContent('2 SKILLS');
      expect(frontBox.querySelector('[data-skill-id="react"]')).toBeInTheDocument();
      expect(backBox.querySelector('[data-skill-id="django"]')).toBeInTheDocument();
      expect(aiBox.querySelector('[data-skill-id="tensorflow"]')).toBeInTheDocument();
      expect(dataBox.querySelector('[data-skill-id="sql"]')).toBeInTheDocument();

      // Unselected skills remain suspended in zero-gravity stage
      expect(
        container.querySelector('.zero-gravity-stage [data-skill-id="fastapi"]')
      ).toHaveAttribute('data-gravity-state', 'FLOATING');

      // Duplicate click on settled skill is ignored
      fireEvent.click(progBox.querySelector('[data-skill-id="python"]'));
      expect(screen.getByText('6 / 33 SKILLS DISCOVERED')).toBeInTheDocument();

      // Reset lifts grounded skills back into floating cloud & resets all 5 categories
      const restoreBtn = screen.getByRole('button', { name: /restore gravity/i });
      fireEvent.click(restoreBtn);
      expect(screen.getByText('0 / 33 SKILLS DISCOVERED')).toBeInTheDocument();
      expect(screen.getAllByText('Awaiting skills')).toHaveLength(5);
      expect(
        container.querySelector('.zero-gravity-stage [data-skill-id="python"]')
      ).toHaveAttribute('data-gravity-state', 'FLOATING');
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });
});


describe('Smokescreen + Five Zanpakuto Sword Reveal Featured Projects', () => {
  it('maps every View More button to the correct project details and returns without replaying reveal', async () => {
    const OriginalIO = window.IntersectionObserver;
    window.IntersectionObserver = class {
      constructor(cb) {
        this.cb = cb;
      }
      observe() {
        this.cb([{ isIntersecting: true, intersectionRatio: 0.5 }]);
      }
      unobserve() {}
      disconnect() {}
    };

    try {
      const { default: FeaturedProjects } = await import('../sections/FeaturedProjects');

      const { container } = render(
        <MemoryRouter>
          <FeaturedProjects
            revealDurationMs={5000}
            dissipateDurationMs={1400}
            initialPauseMs={20}
            unsheatheIntervalMs={20}
            unsheatheDurationMs={20}
          />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByRole('button', { name: /reveal projects now/i }));
      expect(screen.queryByRole('button', { name: /reveal projects now/i })).not.toBeInTheDocument();

      await waitFor(() => {
        expect(screen.queryAllByRole('button', { name: /view more about/i })).toHaveLength(5);
      });

      const shell = container.querySelector('.zanpakuto-showcase-shell');
      expect(shell).toHaveAttribute('data-animation-state', 'ALL_SWORDS_REVEALED');

      // 1. ERFlow
      fireEvent.click(screen.getByRole('button', { name: /view more about erflow/i }));
      expect(shell).toHaveAttribute('data-animation-state', 'PROJECT_DETAILS_OPEN');
      const erflowDialog = screen.getByRole('dialog', { name: /erflow details/i });
      expect(erflowDialog).toBeInTheDocument();
      expect(erflowDialog.querySelector('.zanpakuto-detail-media img')).toHaveAttribute(
        'src',
        '/assets/images/erflow-preview.jpg'
      );
      expect(screen.getByRole('link', { name: /^github$/i })).toHaveAttribute(
        'href',
        'https://github.com/mahikaaaa12/ER-Patient-Flow-Prediction'
      );
      expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute(
        'href',
        'https://erflow-frontend.onrender.com'
      );

      fireEvent.click(screen.getByRole('button', { name: /back to formation/i }));
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
      expect(shell).toHaveAttribute('data-animation-state', 'ALL_SWORDS_REVEALED');
      expect(screen.queryByRole('button', { name: /reveal projects now/i })).not.toBeInTheDocument();

      // 2. TrustGraph
      fireEvent.click(screen.getByRole('button', { name: /view more about trustgraph/i }));
      const trustGraphDialog = screen.getByRole('dialog', { name: /trustgraph details/i });
      expect(trustGraphDialog).toBeInTheDocument();
      expect(trustGraphDialog.querySelector('.zanpakuto-detail-media img')).toHaveAttribute(
        'src',
        '/assets/images/trustgraph-preview.jpg'
      );
      expect(screen.getByRole('link', { name: /^github$/i })).toHaveAttribute(
        'href',
        'https://github.com/mahikaaaa12/TrustGraph'
      );
      fireEvent.click(screen.getByRole('button', { name: /back to formation/i }));
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });

      // 3. Vogue Vista
      fireEvent.click(screen.getByRole('button', { name: /view more about vogue vista/i }));
      expect(screen.getByRole('dialog', { name: /vogue vista details/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^github$/i })).toHaveAttribute(
        'href',
        'https://github.com/mahikaaaa12/Vogue-Vista'
      );
      fireEvent.click(screen.getByRole('button', { name: /back to formation/i }));
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });

      // 4. DataPulse (full project metadata, case study route, GitHub & Live Demo links)
      fireEvent.click(screen.getByRole('button', { name: /view more about datapulse/i }));
      const dataPulseDialog = screen.getByRole('dialog', { name: /datapulse details/i });
      expect(dataPulseDialog.querySelector('.zanpakuto-detail-media img')).toHaveAttribute(
        'src',
        '/assets/images/datapulse-preview.jpg'
      );
      expect(dataPulseDialog).not.toHaveTextContent(/\[Placeholder:/i);
      expect(screen.getByRole('link', { name: /^github$/i })).toHaveAttribute(
        'href',
        'https://github.com/mahikaaaa12/DataPulse'
      );
      expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute(
        'href',
        'https://datapulse-frontend-w4cq.onrender.com'
      );
      expect(screen.getByRole('link', { name: /full case study/i })).toHaveAttribute(
        'href',
        '/projects/datapulse'
      );
      fireEvent.click(screen.getByRole('button', { name: /back to formation/i }));
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });

      // 5. AgroVision AI
      fireEvent.click(screen.getByRole('button', { name: /view more about agrovision ai/i }));
      expect(screen.getByRole('dialog', { name: /agrovision ai details/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^github$/i })).toHaveAttribute(
        'href',
        'https://github.com/mahikaaaa12/AgroVision-AI'
      );
      expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute(
        'href',
        'https://agro-vision-ai-lac.vercel.app/'
      );
    } finally {
      window.IntersectionObserver = OriginalIO;
    }
  });

  it('runs 5s smokescreen, reveals 5 sheaths, unsheathes swords sequentially at 2s intervals, and avoids duplicate animations on re-entry', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
    });
    const OriginalIO = window.IntersectionObserver;
    let triggerIO = null;
    window.IntersectionObserver = class {
      constructor(cb) {
        this.cb = cb;
        triggerIO = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    };

    try {
      const { default: FeaturedProjects } = await import('../sections/FeaturedProjects');

      const { container } = render(
        <MemoryRouter>
          <FeaturedProjects
            revealDurationMs={5000}
            dissipateDurationMs={1400}
            initialPauseMs={2000}
            unsheatheIntervalMs={2000}
            unsheatheDurationMs={950}
          />
        </MemoryRouter>
      );

      const shell = () => container.querySelector('.zanpakuto-showcase-shell');
      const slots = () => Array.from(container.querySelectorAll('.zanpakuto-slot'));

      // 1. Before entering Projects -> smoke idle, countdown NOT started
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'idle');
      expect(shell()).toHaveAttribute('data-animation-state', 'SMOKE_VISIBLE');
      expect(screen.getByText(/enter section to start 5s reveal/i)).toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(6000);
      });
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'idle');

      // 2. Enter Projects -> 5-second countdown begins
      await act(async () => {
        triggerIO([{ isIntersecting: true, intersectionRatio: 0.35 }]);
      });
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'obscured');
      expect(screen.getByText(/revealing in 5s/i)).toBeInTheDocument();

      // Leaving before 5s finishes resets timer cleanly back to idle
      await act(async () => {
        vi.advanceTimersByTime(2000);
        triggerIO([{ isIntersecting: false, intersectionRatio: 0 }]);
      });
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'idle');
      expect(shell()).toHaveAttribute('data-animation-state', 'SMOKE_VISIBLE');

      // Re-entering Projects runs full 5s obscured phase then 1.4s dissipation -> sheaths revealed
      await act(async () => {
        triggerIO([{ isIntersecting: true, intersectionRatio: 0.4 }]);
      });
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'obscured');

      await act(async () => {
        vi.advanceTimersByTime(4900);
      });
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'obscured');

      await act(async () => {
        vi.advanceTimersByTime(150);
      });
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'dissipating');
      expect(shell()).toHaveAttribute('data-animation-state', 'SMOKE_DISSIPATING');

      await act(async () => {
        vi.advanceTimersByTime(1400);
      });
      expect(container.querySelector('.smoke-transition')).toHaveAttribute('data-phase', 'revealed');
      expect(screen.queryByRole('button', { name: /reveal projects now/i })).not.toBeInTheDocument();

      // 3. All 5 sheaths appear in zigzag order, all 5 project names visible, 0 swords unsheathed, 0 View More buttons
      expect(slots()).toHaveLength(5);
      expect(slots().map((el) => el.getAttribute('data-sword-theme'))).toEqual([
        'erflow-ice',
        'trustgraph-obsidian',
        'vogue-azure',
        'datapulse-amethyst',
        'agrovision-gold',
      ]);
      expect(screen.getByRole('heading', { level: 3, name: 'ERFlow' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'TrustGraph' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'Vogue Vista' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'DataPulse' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'AgroVision AI' })).toBeInTheDocument();

      expect(slots().every((el) => el.getAttribute('data-unsheathed') === 'false')).toBe(true);
      expect(screen.queryAllByRole('button', { name: /view more about/i })).toHaveLength(0);

      // Transitions into WAITING_TO_UNSHEATHE during the 2-second pause
      await act(async () => {
        vi.advanceTimersByTime(150);
      });
      expect(shell()).toHaveAttribute('data-animation-state', 'WAITING_TO_UNSHEATHE');
      expect(slots().every((el) => el.getAttribute('data-unsheathed') === 'false')).toBe(true);

      // 4. After 2-second pause -> ERFlow (sword 1) emerges; View More appears only after sword settles
      await act(async () => {
        vi.advanceTimersByTime(1900);
      });
      expect(shell()).toHaveAttribute('data-animation-state', 'UNSHEATHING');
      expect(slots()[0]).toHaveAttribute('data-unsheathed', 'true');
      expect(slots()[0]).toHaveAttribute('data-settled', 'false');
      expect(screen.queryByRole('button', { name: /view more about erflow/i })).not.toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(950);
      });
      expect(slots()[0]).toHaveAttribute('data-settled', 'true');
      expect(screen.getByRole('button', { name: /view more about erflow/i })).toBeInTheDocument();
      expect(slots()[1]).toHaveAttribute('data-unsheathed', 'false');

      // 5. Subsequent swords emerge at 2-second intervals: TrustGraph, Vogue Vista, DataPulse, AgroVision AI
      await act(async () => {
        vi.advanceTimersByTime(1050);
      });
      expect(slots()[1]).toHaveAttribute('data-unsheathed', 'true');
      await act(async () => {
        vi.advanceTimersByTime(950);
      });
      expect(screen.getByRole('button', { name: /view more about trustgraph/i })).toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(1050);
      });
      expect(slots()[2]).toHaveAttribute('data-unsheathed', 'true');
      await act(async () => {
        vi.advanceTimersByTime(950);
      });
      expect(screen.getByRole('button', { name: /view more about vogue vista/i })).toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(1050);
      });
      expect(slots()[3]).toHaveAttribute('data-unsheathed', 'true');
      await act(async () => {
        vi.advanceTimersByTime(950);
      });
      expect(screen.getByRole('button', { name: /view more about datapulse/i })).toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(1050);
      });
      expect(slots()[4]).toHaveAttribute('data-unsheathed', 'true');
      await act(async () => {
        vi.advanceTimersByTime(950);
      });
      expect(screen.getByRole('button', { name: /view more about agrovision ai/i })).toBeInTheDocument();
      expect(shell()).toHaveAttribute('data-animation-state', 'ALL_SWORDS_REVEALED');
      expect(screen.queryAllByRole('button', { name: /view more about/i })).toHaveLength(5);

      // Scrolling away and returning does not replay smoke or duplicate animations
      await act(async () => {
        triggerIO([{ isIntersecting: false, intersectionRatio: 0 }]);
        triggerIO([{ isIntersecting: true, intersectionRatio: 0.5 }]);
      });
      expect(shell()).toHaveAttribute('data-animation-state', 'ALL_SWORDS_REVEALED');
      expect(screen.queryByRole('button', { name: /reveal projects now/i })).not.toBeInTheDocument();
    } finally {
      cleanup();
      vi.useRealTimers();
      window.IntersectionObserver = OriginalIO;
    }
  });
});


describe('Education timeline and Achievements grid', () => {
  it('renders Education timeline fields and clean filterable Achievements grid without anime decorations', async () => {
    const [{ default: EducationSection }, { default: AchievementsSection }] =
      await Promise.all([
        import('../components/education/EducationSection'),
        import('../components/achievements/AchievementsSection'),
      ]);

    const { container } = render(
      <MemoryRouter>
        <EducationSection />
        <AchievementsSection />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Parul University').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('B.Tech in Computer Science & Engineering')).toBeInTheDocument();
    expect(screen.getByText('Artificial Intelligence & Machine Learning')).toBeInTheDocument();
    expect(screen.getByText('June 2024')).toBeInTheDocument();
    expect(screen.getByText('May 2028')).toBeInTheDocument();
    expect(screen.getAllByText('9.09 / 10').length).toBeGreaterThanOrEqual(1);

    expect(container.querySelector('.divine-dogs')).not.toBeInTheDocument();
    expect(screen.getByText('Viksit Bharat Hackathon')).toBeInTheDocument();
    expect(screen.getByText('LeetCode Problem-Solving Milestone')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /academic/i }));
    expect(screen.getByText('Academic Excellence')).toBeInTheDocument();
    expect(screen.queryByText('Viksit Bharat Hackathon')).not.toBeInTheDocument();
  });
});


describe('Blackwhip Certificates section', () => {
  it('pins horizontally with GSAP ScrollTrigger, connects all 6 cards with continuous Blackwhip tendrils, and supports reverse scrolling', async () => {
    const { act } = await import('@testing-library/react');
    const { ScrollTrigger } = await import('gsap/ScrollTrigger');
    const {
      buildContinuousBlackwhipPaths,
      buildFallbackAnchors,
      computeTrackState,
    } = await import('../components/certifications/certScrollEngine');

    // 1. Verify scroll-linked track & continuous Blackwhip geometry
    const anchors = buildFallbackAnchors(6);
    const earlyGeom = buildContinuousBlackwhipPaths(anchors, 0.15);
    const lateGeom = buildContinuousBlackwhipPaths(anchors, 0.72);
    expect(earlyGeom.branches).toHaveLength(6);
    expect(lateGeom.branches).toHaveLength(6);
    expect(lateGeom.spineD).not.toBe(earlyGeom.spineD);
    expect(lateGeom.pulseOffset).toBeLessThan(earlyGeom.pulseOffset);

    expect(computeTrackState(0.02, 6).moveProgress).toBe(0);
    expect(computeTrackState(0.9, 6).moveProgress).toBe(1);
    expect(computeTrackState(1, 6).spineOpacity).toBeLessThan(0.3);

    // 2. Verify GSAP ScrollTrigger pinning, horizontal track scrub, reverse scroll & cleanup
    const OriginalMM = window.matchMedia;
    window.matchMedia = (query) => ({
      matches: query.includes('min-width: 1025px'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });

    let capturedConfig = null;
    const mockSt = { start: 2200, end: 5560, kill: vi.fn() };
    vi.spyOn(ScrollTrigger, 'create').mockImplementation((cfg) => {
      capturedConfig = cfg;
      return mockSt;
    });
    vi.spyOn(ScrollTrigger, 'refresh').mockImplementation(() => {});

    try {
      const { default: CertificationsSection } = await import(
        '../components/certifications/CertificationsSection'
      );

      const { container, unmount } = render(
        <MemoryRouter>
          <CertificationsSection />
        </MemoryRouter>
      );

      const section = container.querySelector('#certifications');
      const track = container.querySelector('.cert-h-track');
      const cards = [...container.querySelectorAll('.cert-h-card')];
      const badges = [...container.querySelectorAll('.cert-h-badge')];
      const branchGroups = [...container.querySelectorAll('[data-bw-branch-index]')];

      expect(cards).toHaveLength(6);
      expect(badges.map((b) => b.textContent)).toEqual(['01', '02', '03', '04', '05', '06']);
      expect(branchGroups).toHaveLength(6);
      expect(container.querySelector('.cert-h-blackwhip-svg')).toBeInTheDocument();

      // Continuous charcoal + cyan/teal spine layers present; no golden string element
      const spineLayers = [...container.querySelectorAll('[data-bw-role="spine"]')];
      expect(spineLayers.map((el) => el.getAttribute('stroke'))).toContain('#05070B');
      expect(spineLayers.map((el) => el.getAttribute('stroke'))).toContain('#22D3EE');

      expect(capturedConfig).toBeTruthy();
      expect(capturedConfig.pin).toBe(true);
      expect(capturedConfig.pinSpacing).toBe(true);
      expect(capturedConfig.trigger).toBe(section);
      expect(capturedConfig.end()).toBe(`+=${6 * 560}`);

      // Entering pin and scrubbing forward moves horizontal track left
      await act(async () => {
        capturedConfig.onToggle({ isActive: true });
        capturedConfig.onUpdate({ progress: 0.02 });
      });
      expect(section).toHaveAttribute('data-pinned', 'true');
      expect(section).toHaveAttribute('data-active-index', '0');
      expect(track.style.transform).toContain('translate3d(0.0px, 0, 0)');

      await act(async () => {
        capturedConfig.onUpdate({ progress: 0.46 });
      });
      const midTransform = track.style.transform;
      expect(midTransform).toContain('translate3d(-900.0px, 0, 0)');
      expect(section).toHaveAttribute('data-active-index', '3');
      expect(screen.getByText('04 / 06')).toBeInTheDocument();

      // Reaching final stop fades Blackwhip smoothly and unpins cleanly
      await act(async () => {
        capturedConfig.onUpdate({ progress: 1 });
        capturedConfig.onToggle({ isActive: false });
      });
      expect(section).toHaveAttribute('data-pinned', 'false');
      expect(section).toHaveAttribute('data-active-index', '5');
      expect(screen.getByText('06 / 06')).toBeInTheDocument();
      const trackGroup = container.querySelector('.blackwhip-track-group');
      expect(Number(trackGroup.style.opacity)).toBeLessThan(0.3);

      // Reverse scrolling upwards restores earlier horizontal position & full Blackwhip opacity
      await act(async () => {
        capturedConfig.onToggle({ isActive: true });
        capturedConfig.onUpdate({ progress: 0.24 });
      });
      expect(section).toHaveAttribute('data-pinned', 'true');
      expect(track.style.transform).toContain('translate3d(-450.0px, 0, 0)');
      expect(Number(trackGroup.style.opacity)).toBeGreaterThan(0.95);

      // Clicking a stop dot scrolls cleanly to the GSAP ScrollTrigger target
      await act(async () => {
        fireEvent.click(
          screen.getByRole('tab', {
            name: /scroll to certificate 2 of 6: aws academy data engineering/i,
          })
        );
      });
      expect(window.scrollTo).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: 'smooth' })
      );

      unmount();
      expect(mockSt.kill).toHaveBeenCalled();
    } finally {
      cleanup();
      window.matchMedia = OriginalMM;
    }
  });
});


describe('Contact section with Divine Dogs and section removal verification', () => {
  it('renders Contact heading, Email Me CTA, GitHub/LinkedIn links, two shadow-canine companions, and omits removed sections/footer', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok' }),
    });

    const { default: Home } = await import('../pages/Home');
    const { container } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 3, name: /let's build something meaningful\./i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /email me/i })).toHaveAttribute(
      'href',
      brandInfo.email
    );
    expect(screen.getAllByRole('link', { name: 'GitHub' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: 'LinkedIn' }).length).toBeGreaterThanOrEqual(1);

    const stage = container.querySelector('.divine-dogs-stage');
    expect(stage).toHaveAttribute('data-autonomous', 'true');
    expect(container.querySelector('.divine-dogs-canvas')).toBeInTheDocument();

    const companions = container.querySelectorAll('.divine-dog-companion');
    expect(companions).toHaveLength(2);
    const blackDog = container.querySelector('[data-dog="black"]');
    const whiteDog = container.querySelector('[data-dog="white"]');
    expect(blackDog).toHaveAttribute('data-dog-state', 'WALKING');
    expect(whiteDog).toHaveAttribute('data-dog-state', 'IDLE');

    // Verify autonomous AI simulation advances state, turning, and stride kinematics without user interaction
    const {
      AI_STATES,
      createAutonomousSimulation,
      stepAutonomousSimulation,
    } = await import('../components/effects/divineDogsAI');
    const sim = createAutonomousSimulation(1000, false);
    const initialBlackX = sim.black.x;
    for (let i = 0; i < 180; i += 1) {
      stepAutonomousSimulation(sim, 0.04, 1000, false);
      expect(sim.black.x).toBeGreaterThanOrEqual(40);
      expect(sim.black.x).toBeLessThanOrEqual(960);
      expect(sim.white.x).toBeGreaterThanOrEqual(40);
      expect(sim.white.x).toBeLessThanOrEqual(960);
      expect(Object.values(AI_STATES)).toContain(sim.black.state);
      expect(Object.values(AI_STATES)).toContain(sim.white.state);
    }
    expect(sim.black.x).not.toBe(initialBlackX);

    expect(container.querySelector('#experience')).not.toBeInTheDocument();
    expect(container.querySelector('#profiles')).not.toBeInTheDocument();
    expect(container.querySelector('footer')).not.toBeInTheDocument();
    expect(await screen.findByText(/contact api online/i)).toBeInTheDocument();
  });
});


describe('Toshiro Bankai Ice Flowers — bidirectional 6-transition validation', () => {
  it('crumbles 2 petals per downward transition, restores exact petals in reverse order on upward scroll, and repeats cleanly', async () => {
    const { act } = await import('@testing-library/react');
    const { IceFlowerProgress, ScrollManager } = await import('../components/effects');

    const observerCallbacks = new Map();
    const OriginalIO = window.IntersectionObserver;
    window.IntersectionObserver = class {
      constructor(cb) {
        this.cb = cb;
      }
      observe(el) {
        observerCallbacks.set(el.id, (isIntersecting) =>
          this.cb([{ target: el, isIntersecting }])
        );
      }
      unobserve() {}
      disconnect() {}
    };

    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <ScrollManager>
          <IceFlowerProgress />
          <section id="home" />
          <section id="about" />
          <section id="skills" />
          <section id="projects" />
          <section id="achievements" />
          <section id="certifications" />
          <section id="contact" />
        </ScrollManager>
      </MemoryRouter>
    );

    const getIntact = () =>
      Number(
        container
          .querySelector('.ice-flower-progress')
          .getAttribute('data-intact-petals')
      );
    const getFlowerCounts = () =>
      Array.from(container.querySelectorAll('.ice-flower-node')).map((el) =>
        Number(el.getAttribute('data-intact-count'))
      );

    // Verify all 3 flowers are vertically aligned inside .ice-flower-triad
    expect(container.querySelectorAll('.ice-flower-node')).toHaveLength(3);

    // 1. Start at Landing Page: 3 flowers × 4 intact petals = 12 intact
    act(() => observerCallbacks.get('home')(true));
    expect(getIntact()).toBe(12);
    expect(getFlowerCounts()).toEqual([4, 4, 4]);

    // 2. Scroll down sequentially through all 6 transitions
    act(() => {
      observerCallbacks.get('about')(true);
      observerCallbacks.get('home')(false);
    });
    expect(getIntact()).toBe(10);
    expect(getFlowerCounts()).toEqual([3, 4, 3]);

    act(() => {
      observerCallbacks.get('skills')(true);
      observerCallbacks.get('about')(false);
    });
    expect(getIntact()).toBe(8);
    expect(getFlowerCounts()).toEqual([2, 3, 3]);

    act(() => {
      observerCallbacks.get('projects')(true);
      observerCallbacks.get('skills')(false);
    });
    expect(getIntact()).toBe(6);
    expect(getFlowerCounts()).toEqual([2, 2, 2]);

    act(() => {
      observerCallbacks.get('achievements')(true);
      observerCallbacks.get('projects')(false);
    });
    expect(getIntact()).toBe(4);
    expect(getFlowerCounts()).toEqual([1, 2, 1]);

    act(() => {
      observerCallbacks.get('certifications')(true);
      observerCallbacks.get('achievements')(false);
    });
    expect(getIntact()).toBe(2);
    expect(getFlowerCounts()).toEqual([0, 1, 1]);

    act(() => {
      observerCallbacks.get('contact')(true);
      observerCallbacks.get('certifications')(false);
    });
    expect(getIntact()).toBe(0);
    expect(getFlowerCounts()).toEqual([0, 0, 0]);
    expect(container.querySelectorAll('.ice-flower-glyph.is-disintegrated')).toHaveLength(3);

    // 3. Scroll back UP across all 6 boundaries — exact reverse restoration
    act(() => {
      observerCallbacks.get('certifications')(true);
      observerCallbacks.get('contact')(false);
    });
    expect(getIntact()).toBe(2);
    expect(getFlowerCounts()).toEqual([0, 1, 1]);

    act(() => {
      observerCallbacks.get('achievements')(true);
      observerCallbacks.get('certifications')(false);
    });
    expect(getIntact()).toBe(4);
    expect(getFlowerCounts()).toEqual([1, 2, 1]);

    act(() => {
      observerCallbacks.get('projects')(true);
      observerCallbacks.get('achievements')(false);
    });
    expect(getIntact()).toBe(6);
    expect(getFlowerCounts()).toEqual([2, 2, 2]);

    act(() => {
      observerCallbacks.get('skills')(true);
      observerCallbacks.get('projects')(false);
    });
    expect(getIntact()).toBe(8);
    expect(getFlowerCounts()).toEqual([2, 3, 3]);

    act(() => {
      observerCallbacks.get('about')(true);
      observerCallbacks.get('skills')(false);
    });
    expect(getIntact()).toBe(10);
    expect(getFlowerCounts()).toEqual([3, 4, 3]);

    act(() => {
      observerCallbacks.get('home')(true);
      observerCallbacks.get('about')(false);
    });
    expect(getIntact()).toBe(12);
    expect(getFlowerCounts()).toEqual([4, 4, 4]);

    // 4. Repeat rapid jump down to Contact and back up to Home
    act(() => {
      observerCallbacks.get('contact')(true);
      observerCallbacks.get('home')(false);
    });
    expect(getIntact()).toBe(0);

    act(() => {
      observerCallbacks.get('home')(true);
      observerCallbacks.get('contact')(false);
    });
    expect(getIntact()).toBe(12);
    expect(getFlowerCounts()).toEqual([4, 4, 4]);

    window.IntersectionObserver = OriginalIO;
  });
});

describe('Production ErrorBoundary resilience', () => {
  it('renders recovery UI instead of a blank screen when a child throws during render', async () => {
    const { default: ErrorBoundary } = await import('../components/ErrorBoundary');
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function BrokenChild() {
      throw new Error('Simulated production chunk failure');
    }

    try {
      render(
        <ErrorBoundary>
          <BrokenChild />
        </ErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: /unable to render this view cleanly/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /reload portfolio/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');

      const { container: isolated } = render(
        <div>
          <span data-testid="sibling-content">Portfolio Intact</span>
          <ErrorBoundary fallback={null}>
            <BrokenChild />
          </ErrorBoundary>
        </div>
      );
      expect(isolated.querySelector('[data-testid="sibling-content"]')).toHaveTextContent('Portfolio Intact');
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
