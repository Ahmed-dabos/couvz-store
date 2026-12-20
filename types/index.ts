export type Params = { [key: string]: string };
export type SearchParams = { [key: string]: string | undefined };

export type FileInfo = {
  path: string;
  ext: string;
  name: string;
  size: number;
};

export interface FileWithPreview {
  file?: File;
  id?: string;
  liveSource?: string;
  name: string;
  preview?: string;
  progress?: number;
  size: number;
  type: string;
}

export interface FileToUpload {
  file?: File;
  isUploaded?: boolean;
  liveSource?: string | null;
  preview?: string;
  progress?: number;
}

export type PreviewOptions = {
  hideDefaultBtn?: boolean;
  deleteOnRemove?: boolean;
  showOpenInNewTab?: boolean;
  containerSize?: boolean;
  showImagePreview?: boolean; // Show actual image preview or just an icon (horizontal variant only)
};

export interface FilePreviewProps {
  bucket?: string;
  file: FileToUpload | FileWithPreview;
  idx?: number;
  previewOptions?: PreviewOptions;
  removeFile?: (file: string | File) => Promise<void> | void;
  variant?: string;
}
