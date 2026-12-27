# To do from the Biology account (uwpbios202)

## 0. Run `supabase/bios101-share-labs6-10.sql`. STATUS: DONE 12/27/2026

Answer: names_still_hidden 0, rows_not_moved 0, 29 rows moved, limit_is_500 true.
Run again the same day with lab6.opening.v1 added: 0, 0, true, 41 rows visible to the instructor.
Stephen approved 12/25/2026. It does item 1 below too. Same steps as item 1, with this file. It must answer: names_still_hidden 0, rows_not_moved 0, limit_is_500 true.
In the 12/25 8 PM backup, one account holds 98 saved items, so this is urgent if the limit is still 100.

## 1. Raise the limit of saved pages per student from 100 to 500. STATUS: DONE 12/27/2026 (with item 0)

**Approved:** Stephen, 12/24/2026 ("raise it to 500 please"). It has to be done from the Biology Chrome profile, because the bios101 project is only in that Supabase account.

**Why:** a student account can hold saved work from 100 pages. The site now has 125 possible pages, and Labs 6 to 10 bring it to about 220. A student who does nearly everything would see "Your account is full", and new pages would stop saving to the account.

**What to do**
1. In the Biology Chrome profile open https://supabase.com/dashboard/project/klgdfftdoistoqilxejs/sql/new
2. Check that the project name at the top is **bios101**. If it is any other project: stop.
3. Paste all of `supabase/bios101-raise-limit-500.sql` and click Run.
4. It must answer: **OK: the limit is 500**.

**Safe:** it changes one number in the function `bios101_work_save`. No student work is touched. If the live function is not the one we expect, it stops and changes nothing. Running it twice does no harm. Do NOT run the whole of `bios101-work.sql` or `bios101-schema.sql` for this.

**After it worked:** change the status above to "DONE" with the date, and change `count(*) >= 100` to `count(*) >= 500` in `supabase/bios101-work.sql` if it still says 100 (the branch labs6-10 already says 500).
