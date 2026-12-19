from pop_can.etl.data_fetcher import DataFetcher
from pop_can.etl.data_transformer import DataTransformer


class ETLPipeline:
    """Run the full pipeline: fetch new articles into ``raw``, then curate them.

    Each stage is independently runnable (``DataFetcher().run()`` /
    ``DataTransformer().run()``) and opens its own ``etl_runs`` batch; this
    class just sequences them for the common case.
    """

    def __init__(self) -> None:
        self.fetcher = DataFetcher()
        self.transformer = DataTransformer()

    def run(self) -> dict:
        """Fetch then transform. Returns per-stage record counts."""
        fetched = self.fetcher.run()
        transformed = self.transformer.run()
        return {"fetched": fetched, "transformed": transformed}
