export class UserCreationError extends Error {
  constructor(message = "Failed to create user") {
    super(message);
    this.name = UserCreationError.name;
  }
}

export class UserFindAllError extends Error {
  constructor(message = "Failed to fetch users") {
    super(message);
    this.name = UserFindAllError.name;
  }
}

export class UserNotFoundError extends Error {
  constructor(message = "User not found") {
    super(message);
    this.name = UserNotFoundError.name;
  }
}

export class DuplicateUserError extends Error {
  constructor(message = "User already exists") {
    super(message);
    this.name = DuplicateUserError.name;
  }
}
