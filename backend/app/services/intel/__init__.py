"""Market & news intelligence: collect public news, then match it locally.

Nothing in this package sends business records anywhere. Fetchers only download
public feeds with fixed, non-personal queries; all business matching happens in
`bridge` on this computer.
"""
from . import bridge, classify, runner, sources, store  # noqa: F401

__all__ = ["bridge", "classify", "runner", "sources", "store"]
