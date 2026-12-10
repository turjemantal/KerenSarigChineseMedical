export class ClientArchivePreviewDto {
  phone: string;
}

export class ClientArchiveDto extends ClientArchivePreviewDto {
  revision: string;
}
