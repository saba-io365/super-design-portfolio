const SESSION_KEY = 'portfolio.workspace-entered';

export function hasEnteredWorkspace(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === 'yes';
  } catch {
    return false;
  }
}

export function rememberWorkspaceEntry(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, 'yes');
  } catch {
    // The current page still dismisses the intro if session storage is unavailable.
  }
}
