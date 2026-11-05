# Client demo script

A 15–20 minute walkthrough of EPMS using the Northbridge Engineering demo data. Northbridge is a fictional civil engineering firm; every account uses the reserved `northbridge.example` domain, so nothing can reach a real person.

## Before the meeting

1. Set `SEED_DEMO_PASSWORD` in `backend/.env`.
2. Apply migrations and rebuild the demo:

   ```bash
   npm run migration:run
   npm run seed:demo -- --reset
   ```

   The seed prints each project's health. The bridge should read **AT RISK** with 2 overdue tasks; the others **HEALTHY**. Dates are relative to the day you run it, so rebuild on the day of the demo, or the day before.

3. Start the app (`npm run dev:backend` and, in a second terminal, `npm run dev:frontend`) and sign in as Elena in one browser window. For the Member and administrator parts, open a private window for the second account.

`--reset` deletes only the demo accounts and the projects they own, so it is safe to run between rehearsals and right before the meeting.

## Accounts

All demo accounts use the `SEED_DEMO_PASSWORD` password.

| Person         | Email                                | Shows                                                  |
| -------------- | ------------------------------------ | ------------------------------------------------------ |
| Elena Vargas   | `elena.vargas@northbridge.example`   | Owner of the bridge; present from this account         |
| David Okafor   | `david.okafor@northbridge.example`   | Manager on the bridge; Owner of the SCADA upgrade      |
| Tomás Silva    | `tomas.silva@northbridge.example`    | A Member with several tasks, one of them overdue       |
| Priya Raman    | `priya.raman@northbridge.example`    | Member on the bridge, Manager on the transit study     |
| Hannah Becker  | `hannah.becker@northbridge.example`  | Owner of the transit study                             |
| Kenji Watanabe | `kenji.watanabe@northbridge.example` | Controls engineer across three projects                |
| Grace Lin      | `grace.lin@northbridge.example`      | Administrator: Settings > Users and the admin override |

## Projects

| Project                                | Elena's role | Story                                                                                   |
| -------------------------------------- | ------------ | --------------------------------------------------------------------------------------- |
| Riverside Pedestrian Bridge Retrofit   | Owner        | Mid-design, 20 tasks, custom statuses In Review and Awaiting Permit, 2 overdue, At risk |
| Water Treatment Plant SCADA Upgrade    | Manager      | Early stage and on schedule, Healthy                                                    |
| Downtown Transit Hub Feasibility Study | Member       | Shows what a Member can and can't do                                                    |
| Harbor Office HVAC Replacement         | Owner        | Completed, read-only                                                                    |

## Walkthrough

### 1. The problem (1 minute)

"Engineering teams track work across spreadsheets, email, and chat, so nobody has one view of who owns what, what's late, and how far a project has progressed." EPMS is that one view.

### 2. List: the plan at a glance (3 minutes)

Open **Riverside Pedestrian Bridge Retrofit**. It opens on the List.

- Each task has a number, assignee, status, dates, duration in working days, and progress.
- Sort by due date: the detour plan and the environmental permit are overdue.
- Filter by member: pick Tomás to show one person's workload.
- The bottom bar shows the project's health, progress against plan, and projected finish, always visible.

### 3. A task in detail (2 minutes)

Open **Pedestrian detour plan**.

- Edit the description, dates, priority, or estimated hours; changes save automatically.
- Change the status. Point out that progress follows the status: Done sets 100%, and moving back to In Progress keeps a realistic value.

### 4. Board: moving work (3 minutes)

Switch to **Board**.

- Columns are the project's own statuses, including **In Review** and **Awaiting Permit**.
- Drag **Public information meeting** from To Do to In Progress. Progress updates by itself.
- Use **Undo** to put it back: mistakes are cheap.

### 5. Dashboard: is the project healthy? (3 minutes)

Switch to **Dashboard**.

- Health reads **At risk**: two tasks are overdue and progress trails the plan.
- The KPIs: planned finish, deviation, schedule performance (SPI), overdue, due in 7 days, unassigned.
- **Workload** shows each person's open tasks and hours left, plus an Unassigned row.
- **Needs attention** lists what to act on, most urgent first. Open a row to jump to the task.
- Then open **Water Treatment Plant SCADA Upgrade** > Dashboard for contrast: Healthy and ahead of plan.
- Click **My work** at the top of the sidebar: the same layout for Elena's own tasks across all four projects, with her role and each project's health. Clicking a task opens it in its project.

### 6. Team and invitations (2 minutes)

Back on the bridge, open **Team**.

- Members with their project role and open tasks.
- A pending invitation for `lucia.moreno@northbridge.example`. Invite someone new: EPMS creates a link to copy into email or chat.
- Roles are per project: Elena owns the bridge but is only a Member of the transit study.

### 7. Settings (2 minutes)

Open **Settings** from the tab or from Elena's name at the bottom of the sidebar.

- **Task statuses**: add or rename a status; each belongs to To Do, In Progress, or Done.
- **Preferences**: one color for every progress bar, for everyone on the project.
- **Project details**: mark the project Completed.
- Account and Privacy: change your name, or hide your email from other Members.

### 8. Finished work stays safe (1 minute)

Open **Harbor Office HVAC Replacement**. It's Completed, so it's read-only for everyone, with a banner to reopen it.

### 9. A Member's view (1 minute)

Open **Downtown Transit Hub Feasibility Study**, where Elena is a Member.

- She can update her own tasks, such as **Ridership data review**.
- Project settings, statuses, and member management aren't available to her.

### 10. Administration (optional, 1 minute)

In the private window, sign in as Grace Lin. **Settings > Users** lists every account with an Administrator switch. Everyone else's access comes only from their project roles.

## Questions clients often ask

- **Can we use our own statuses?** Yes, per project, as on the bridge.
- **Does it send email?** Not yet; invitations are links you share. Email delivery is planned.
- **Who can see what?** Only project members see a project. Owners and Managers manage it; Members work on their tasks.

## Team 2 TA demo

Run `npm run migration:run`, then `npm run seed:team2`. This adds a separate **Team 2 — EPMS Development** project without changing the Northbridge demo. Repeated runs preserve the existing project, passwords, and demo edits. Creation is transactional, so a failure does not leave a partial project.

All seven accounts initially use **`Team2Demo!`**, or `SEED_TEAM2_PASSWORD` if set before the first seed. These credentials are for local demonstrations only. The seed refuses `NODE_ENV=production`. Addresses use the reserved `.example` domain.

| Name             | Email                       | Project role |
| ---------------- | --------------------------- | ------------ |
| Sergio Gallegos  | `sergio@team2epms.example`  | Owner        |
| Karla Monroy     | `karla@team2epms.example`   | Manager      |
| Jesus Benitez    | `jesus@team2epms.example`   | Member       |
| Mt Tahmina Akter | `tahmina@team2epms.example` | Member       |
| Juan Reynosa     | `juan@team2epms.example`    | Member       |
| Brayan Mendoza   | `brayan@team2epms.example`  | Member       |
| Miguel Renteria  | `miguel@team2epms.example`  | Member       |

None of these accounts is a global administrator. Names identify the team, but assignments, roles, progress, and dates are illustrative and do not claim who performed the actual work.

Sign in as Sergio and open the project. Show the 15 tasks in List, switch to Board to show To Do, In Progress, In Review, and Done, then open Dashboard to show the overdue SYS01 task and workload, including an unassigned presentation rehearsal. Team shows all seven members. In a separate browser session, sign in as Miguel to demonstrate a Member updating their assigned SYS01 task. Dates are relative to the first seed run and are preserved on reruns.
