import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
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

    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '12')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'AI / ML' }));
    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '3')).toBeInTheDocument();

    const searchInput = screen.getByRole('textbox', { name: /search projects/i });
    fireEvent.change(searchInput, { target: { value: 'AgroVision' } });
    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'AgroVision AI' })).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'nonexistent-xyz' } });
    expect(screen.getByText(/no projects match your filters/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /clear all filters/i }));
    expect(screen.getByText((_, node) => node?.id === 'countNum' && node.textContent === '12')).toBeInTheDocument();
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

  it('resolves /projects/erflow and renders fallback for unknown slugs', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/projects/erflow']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetails />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'ERFlow' })).toBeInTheDocument();
    unmount();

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
        status: 500,
        json: async () => ({ success: false, message: 'Server temporarily unavailable.' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, message: 'Message sent successfully.' }),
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

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText(/server temporarily unavailable/i)).toBeInTheDocument();
    expect(window.plausible).toHaveBeenCalledWith('contact_form_submit', {
      props: { status: 'api_error' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText(/message sent successfully/i)).toBeInTheDocument();
    expect(window.plausible).toHaveBeenCalledWith('contact_form_submit', {
      props: { status: 'success' },
    });

    await waitFor(() => {
      const contactCall = fetchMock.mock.calls.find(([url]) => url.endsWith('/api/contact'));
      const sentBody = JSON.parse(contactCall[1].body);
      expect(sentBody.message).toBe('Subject: SWE Internship\n\nHello Mahika');
    });

    delete window.plausible;
  });
});

describe('Resume download availability', () => {
  it('ensures resume PDF exists in public assets and links expose download attributes', () => {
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
        <Footer />
      </MemoryRouter>
    );

    const resumeLinks = screen.getAllByRole('link', { name: /download resume/i });
    expect(resumeLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of resumeLinks) {
      expect(link).toHaveAttribute('href', brandInfo.resumePath);
      expect(link).toHaveAttribute('download', brandInfo.resumeFilename);
    }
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
