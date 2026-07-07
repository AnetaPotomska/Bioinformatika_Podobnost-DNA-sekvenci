if (!require(ggplot2)) install.packages("ggplot2")
library(ggplot2)

method <- "global"
data <- read.csv(paste(method, ".csv", sep = ""))
print(data)

plot <- ggplot(data, aes(x = DatasetSize, y = AvgRuntime)) +
  geom_line(color = "blue", size = 1) +            
  geom_point(color = "red", size = 3) +   
  geom_abline(slope = 1, intercept = 0, color = "green", linetype = "dashed", size = 1) + 
  labs(
    title = "Průměrná doba běhu algoritmu vs Velikost datasetu",
    x = "Velikost datasetu (počet sekvencí)",
    y = "Průměrná doba běhu (v sekundách)"
  ) +
  theme_minimal() +                               
  theme(
    text = element_text(size = 12),               
    plot.title = element_text(hjust = 0.5),
    plot.background = element_rect(fill = "white", color = NA)
  )

ggsave(paste(method, ".png", sep = ""), plot, width = 8, height = 6)
print(plot)