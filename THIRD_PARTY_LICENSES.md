# Third-party license review

| Upstream | Revision | Evidence |
| --- | --- | --- |
| [Bookkeeper frontend](https://github.com/flatlogic/bookkeeper) | `bf56689970f94bf4900fa5ebe89236946df929f8` | MIT, with the Flatlogic copyright and permission notice in `bookkeeper/LICENSE`. |
| [Bookkeeper backend](https://github.com/flatlogic/bookkeeper-backend) | `a52c1bf196a92f3562dc1662be89e81ab139bebc` | The manifest declares ISC and names Flatlogic LLC as author. The checkout and fetched history contain no standalone LICENSE or COPYING file. |

MIT and ISC allow commercial use and require preservation of the applicable notices. Flatlogic expressly names Bookkeeper UI in its [open-source announcement](https://flatlogic.com/blog/all-flatlogic-templates-are-now-open-source-and-free/). The project uses the backend's repository-specific ISC declaration for local course development and preserves its Flatlogic author attribution and license metadata. The checkout provides no standalone backend notice to reproduce.

Installed package manifests declare MIT, ISC, Apache-2.0, BSD-2-Clause, BSD-3-Clause, CC-BY-4.0, CC0-1.0, OFL-1.1, MPL-2.0, MIT-0 and 0BSD, including combinations. Four packages without a `license` field carry MIT license information in a README or LICENSE file (`format`, `object-mapper`, `passport-strategy`, and `pause`). Preserve applicable attribution and license files when packaging. The distribution review still needs to cover bundled fonts, images, and other artwork used by the final application.
