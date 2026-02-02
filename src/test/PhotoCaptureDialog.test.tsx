import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PhotoCaptureDialog } from '../components/room/PhotoCaptureDialog';
import { FurnitureItem } from '../types/furniture';

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock URL.createObjectURL and URL.revokeObjectURL
global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = vi.fn();

describe('PhotoCaptureDialog', () => {
  const mockOnOpenChange = vi.fn();
  const mockOnAddCustomFurniture = vi.fn();
  
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly when open', () => {
    render(
      <PhotoCaptureDialog 
        open={true} 
        onOpenChange={mockOnOpenChange} 
        onAddCustomFurniture={mockOnAddCustomFurniture} 
      />
    );

    expect(screen.getByText('Capture Furniture Photo')).toBeInTheDocument();
    expect(screen.getByText('Take a photo or upload an image of furniture to add it to your room')).toBeInTheDocument();
    expect(screen.getByText('Open Camera')).toBeInTheDocument();
  });

  it('handles image upload and transitions to configure step', async () => {
    render(
      <PhotoCaptureDialog 
        open={true} 
        onOpenChange={mockOnOpenChange} 
        onAddCustomFurniture={mockOnAddCustomFurniture} 
      />
    );

    const file = new File(['(⌐□_□)'], 'chucknorris.png', { type: 'image/png' });
    // Use document.querySelector to find portal-ed content
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeInTheDocument();

    // Mock FileReader
    const mockFileReader = {
      readAsDataURL: vi.fn(),
      result: 'data:image/png;base64,mockdata',
      onload: null as any,
    };
    
    // Spy on FileReader constructor
    vi.spyOn(window, 'FileReader').mockImplementation(() => mockFileReader as any);

    // Set files manually for JSDOM
    Object.defineProperty(input, 'files', {
      value: [file],
    });
    fireEvent.change(input!);
    
    // Trigger onload manually since we mocked FileReader
    mockFileReader.onload({ target: { result: 'data:image/png;base64,mockdata' } });

    await waitFor(() => {
      expect(screen.getByText('Configure Furniture')).toBeInTheDocument();
    });
    
    expect(screen.getByLabelText('Furniture Name')).toBeInTheDocument();
  });

  it('allows entering details and generating 3D model', async () => {
    render(
      <PhotoCaptureDialog 
        open={true} 
        onOpenChange={mockOnOpenChange} 
        onAddCustomFurniture={mockOnAddCustomFurniture} 
      />
    );

    const file = new File(['test'], 'test.png', { type: 'image/png' });
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeInTheDocument();
    
    const mockFileReader = {
        readAsDataURL: vi.fn(),
        onload: null as any,
    };
    vi.spyOn(window, 'FileReader').mockImplementation(() => mockFileReader as any);
    
    // Set files manually for JSDOM
    Object.defineProperty(input, 'files', {
      value: [file],
    });
    fireEvent.change(input!);
    
    // Verify we are still in catch until onload
    expect(screen.queryByText('Furniture Name')).not.toBeInTheDocument();

    // Trigger onload
    mockFileReader.onload({ target: { result: 'data:image/png;base64,test' } });

    await waitFor(() => {
        expect(screen.getByText('Configure Furniture')).toBeInTheDocument();
    });

    // Fill in Name
    const nameInput = screen.getByLabelText('Furniture Name');
    fireEvent.change(nameInput, { target: { value: 'My Cool Chair' } });

    // Click Generate
    const generateBtn = screen.getByText('Generate 3D Model');
    fireEvent.click(generateBtn);
    
    // Should see loading
    expect(screen.getByText('Generating 3D Model...')).toBeInTheDocument();

    // Wait for async process
    await waitFor(() => {
        expect(mockOnAddCustomFurniture).toHaveBeenCalled();
    }, { timeout: 3000 });

    const calledArg = mockOnAddCustomFurniture.mock.calls[0][0] as FurnitureItem;
    expect(calledArg.name).toBe('My Cool Chair');
    expect(calledArg.imageUrl).toBe('data:image/png;base64,test');
    expect(calledArg.isCustom).toBe(true);
  });
});
