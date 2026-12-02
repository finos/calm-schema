# Timeline examples

| File | Shows |
|---|---|
| `linear.timeline.json` | A timeline without `predecessor`. The order of `moments` is the order of the timeline. Every 1.3 timeline has this form. |
| `branching.timeline.json` | A tree of moments. `v2-microservices` is the current moment. Three alternative futures follow it: one `chosen`, one `rejected` and one `superseded`. Two `proposed` futures follow the chosen moment. |

Only the moments from the root to `current-moment` have `valid-from`, because only those moments were
in effect.

`branching.timeline.json` lists its moments in the recommended order: the moments from the root to
`current-moment`, then the moments after it that are not `rejected` or `superseded`, then the
`rejected` and `superseded` moments. Tools that support only 1.3 show the moments in array order, so
they show the real history first.

The `detailed-architecture` files do not exist. JSON Schema does not resolve them.
