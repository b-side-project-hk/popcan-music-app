"""Run the pipeline: ``python -m pipeline``."""

from common.etl_logging import setup_logging
from config import Settings
from fetch.data_fetcher import DataFetcher
from transform.data_transformer import DataTransformer


def run_pipeline() -> None:
    """Fetch new articles into ``raw``, then curate them."""
    setup_logging()
    settings = Settings()
    DataFetcher(settings).run()
    DataTransformer(settings).run()


if __name__ == "__main__":
    run_pipeline()
