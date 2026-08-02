"""
Logging configuration for the OrbitDesk Support Agent.

This module provides a pre-configured logger with standard formatting
for debugging and tracking LangGraph node execution.
"""

import logging
import sys

def get_logger(name: str) -> logging.Logger:
    """
    Creates and configures a logger.
    
    Args:
        name: The name of the logger (typically __name__).
        
    Returns:
        logging.Logger: A configured logger instance.
    """
    logger = logging.getLogger(name)
    
    # Prevent duplicate handlers if get_logger is called multiple times
    if not logger.handlers:
        logger.setLevel(logging.INFO)
        
        # Create console handler
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setLevel(logging.INFO)
        
        # Define logging format
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        console_handler.setFormatter(formatter)
        
        # Add handler to logger
        logger.addHandler(console_handler)
        
        # Do not propagate to root logger to avoid duplicate output
        logger.propagate = False
        
    return logger
