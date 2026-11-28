# Current local preview

- Website: `http://127.0.0.1:5188/`
- Admin: `http://127.0.0.1:5188/admin`
- API: `http://127.0.0.1:4000`
- Isolated local PostgreSQL cluster: `.local/postgres`, port 55432. This is separate from the existing system PostgreSQL service.

A local administrator was created on the user's request. Its password is stored as a bcrypt hash in the local database; login credentials are delivered privately in the task reply and are never committed. No production administrator was created.

The frontend preview is running. The execution approval review rejected automatic backend startup with the generic reason `blocked by policy`, including after restricting development API binding to `127.0.0.1`. No authentication bypass was added.

The latest public preview is a single continuous page with clean section URLs: `/`, `/about-us`, `/services`, `/resources` and `/contact-us`. Old hash URLs automatically change to their matching clean path. Direct loads and browser history keep section scrolling. The frontend was restarted as a hidden background process on port 5188, with its process ID and logs under ignored `.local` files.

The current revision uses one orange-gradient brand theme, an enlarged separate logo/wordmark/tagline and restored original submenu groups. Light/dark switching has been removed, including old saved theme preferences. About uses versioned edited portraits; originals and edit prompts are documented in `IMAGE_EDITS.md`. Refresh with Ctrl+F5 to load the latest revision.

The user can review and manually run the ignored, machine-local `.local/start-api.cmd` from the repository root:

```powershell
.\.local\start-api.cmd
```

Keep that terminal open, then refresh `/admin` and use the supplied local credentials. This launcher contains the local database address and preview origin only; it does not contain an admin password. It is local to this checkout, so it is not present in a fresh clone. For another machine, follow the standard environment/admin setup in `README.md`.

To start the frontend again:

```powershell
npm.cmd run dev -w frontend
```

Vite now defaults to port 5188. If that port is occupied it will report the next available port. Update `FRONTEND_URL` to that exact local origin when using a different port.

You can also run `.\scripts\start-preview.cmd`. Keep that terminal open. The frontend can display the imported public content while the API is offline; admin access and contact submission require the API launcher above.
