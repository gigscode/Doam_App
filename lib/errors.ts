export class AppError extends Error {
  status: number
  field?: string

  constructor(status: number, message: string, field?: string) {
    super(message)
    this.name = 'AppError'
    this.status = status
    this.field = field
  }
}
