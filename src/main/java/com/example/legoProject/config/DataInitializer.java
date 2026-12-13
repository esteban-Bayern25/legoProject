package com.example.legoProject.config;

import com.example.legoProject.model.LegoSet;
import com.example.legoProject.repository.LegoSetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    CommandLineRunner initDatabase(LegoSetRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                LegoSet falcon = new LegoSet(
                    "75192-1",
                    "Millennium Falcon (UCS)",
                    "Star Wars",
                    7541,
                    new BigDecimal("849.99"),
                    new BigDecimal("699.99")
                );

                LegoSet rivendell = new LegoSet(
                    "10316-1",
                    "The Lord of the Rings: Rivendell",
                    "Lord of the Rings",
                    6167,
                    new BigDecimal("499.99"),
                    new BigDecimal("420.00")
                );

                repository.save(falcon);
                repository.save(rivendell);

                log.info("Database preloaded with {} sample LEGO sets.", repository.count());
            }
        };
    }
}