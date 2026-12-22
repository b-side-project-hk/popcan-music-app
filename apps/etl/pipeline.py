"""Run the pipeline: ``python -m pipeline``."""

from config import Settings
from data_fetcher import DataFetcher
from data_transformer import DataTransformer
from etl_logging import setup_logging


def run_pipeline() -> None:
    """Fetch new articles into ``raw``, then curate them."""
    setup_logging()
    settings = Settings()
    DataFetcher(settings).run()
    DataTransformer(settings).run()


if __name__ == "__main__":
    run_pipeline()
