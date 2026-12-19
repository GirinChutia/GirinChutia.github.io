---
title: "Sample post: how writing works on this site"
description: "A draft that shows the formatting available. Delete it or set draft to false."
date: 2026-12-19
draft: true
---

This is a sample. It is a draft, so it appears when you run `npm run dev` and is left out of the live site. Delete the file when you no longer need the reference.

## Adding a post

Create a file in `src/content/posts/`, for example `my-post.md`. The top of the file holds the details:

```yaml
---
title: "Why my detector missed small objects"
description: "One sentence that shows in the post list and in link previews."
date: 2026-12-20
---
```

Push to `main` and the site rebuilds. Set `draft: true` to keep a post off the live site while you write it.

## Code

```python
import torch

def iou(a, b):
    """Intersection over union for two boxes in (x1, y1, x2, y2) form."""
    x1, y1 = torch.max(a[:2], b[:2])
    x2, y2 = torch.min(a[2:], b[2:])
    inter = (x2 - x1).clamp(0) * (y2 - y1).clamp(0)
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return inter / (area(a) + area(b) - inter)
```

Inline code such as `torch.compile` looks like this.

## Images and tables

Put images in `public/images/` and reference them as `![Alt text](/images/name.png)`.

| Model | Size | Accuracy |
| --- | --- | --- |
| Before | 5.2 MB | 97% |
| After | 0.43 MB | 97% |

> A quote looks like this.

A list:

- First point
- Second point
